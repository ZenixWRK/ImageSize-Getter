import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertImageRequestSchema } from "@shared/schema";
import axios from "axios";
import sizeOf from "image-size";
import cors from "cors";

export async function registerRoutes(app: Express): Promise<Server> {
  // Enable CORS for all routes (important for Roblox HttpService)
  app.use(cors({
    origin: true,
    credentials: false,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));

  // Main API endpoint for getting image dimensions
  app.get('/api/getImageSize', async (req, res) => {
    try {
      const assetId = req.query.assetId as string;
      
      if (!assetId) {
        return res.status(400).json({ error: 'No assetId provided' });
      }

      // Validate assetId is numeric
      if (!/^\d+$/.test(assetId)) {
        return res.status(400).json({ error: 'Invalid assetId format. Must be numeric.' });
      }

      // Check if we have cached this request
      const existing = await storage.getImageRequestByAssetId(assetId);
      if (existing && existing.width && existing.height) {
        return res.json({
          width: existing.width,
          height: existing.height
        });
      }

      // Create or get request record
      let request = existing;
      if (!request) {
        request = await storage.createImageRequest({ assetId });
      }

      // Roblox CDN URL pattern for images
      const url = `https://assetdelivery.roblox.com/v1/asset/?id=${assetId}`;

      try {
        const response = await axios.get(url, { 
          responseType: 'arraybuffer',
          timeout: 10000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        });

        const dimensions = sizeOf(response.data);
        
        if (!dimensions.width || !dimensions.height) {
          await storage.updateImageRequest(request.id, {
            error: 'Could not determine image dimensions'
          });
          return res.status(500).json({ error: 'Could not determine image dimensions' });
        }

        // Update the request with successful dimensions
        await storage.updateImageRequest(request.id, {
          width: dimensions.width,
          height: dimensions.height,
          error: null
        });

        res.json({
          width: dimensions.width,
          height: dimensions.height
        });

      } catch (fetchError) {
        const errorMessage = axios.isAxiosError(fetchError) 
          ? `Failed to fetch asset: ${fetchError.response?.status || 'Network error'}`
          : 'Failed to process image';

        await storage.updateImageRequest(request.id, {
          error: errorMessage
        });

        if (axios.isAxiosError(fetchError) && fetchError.response?.status === 404) {
          return res.status(404).json({ error: 'Asset not found or not accessible' });
        }

        return res.status(500).json({ error: errorMessage });
      }

    } catch (error) {
      console.error('Error in getImageSize:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Legacy endpoint for backward compatibility (without /api prefix)
  app.get('/getImageSize', async (req, res) => {
    // Redirect to the new API endpoint
    const assetId = req.query.assetId as string;
    if (assetId) {
      return res.redirect(`/api/getImageSize?assetId=${assetId}`);
    }
    return res.status(400).json({ error: 'No assetId provided' });
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'online', timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);
  return httpServer;
}
