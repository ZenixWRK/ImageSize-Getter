import { VercelRequest, VercelResponse } from '@vercel/node';
import axios from 'axios';
import sizeOf from 'image-size';

// In-memory cache for Vercel serverless function
const cache = new Map<string, { width: number; height: number; timestamp: number }>();
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Enable CORS for Roblox HttpService
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const assetId = req.query.assetId as string;
    
    if (!assetId) {
      return res.status(400).json({ error: 'No assetId provided' });
    }

    // Validate assetId is numeric
    if (!/^\d+$/.test(assetId)) {
      return res.status(400).json({ error: 'Invalid assetId format. Must be numeric.' });
    }

    // Check cache first
    const cached = cache.get(assetId);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return res.json({
        width: cached.width,
        height: cached.height
      });
    }

    // Roblox CDN URL pattern for images
    const url = `https://assetdelivery.roblox.com/v1/asset/?id=${assetId}`;

    try {
      const response = await axios.get(url, { 
        responseType: 'arraybuffer',
        timeout: 8000, // Reduced for Vercel's 10s limit
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      const dimensions = sizeOf(response.data);
      
      if (!dimensions.width || !dimensions.height) {
        return res.status(500).json({ error: 'Could not determine image dimensions' });
      }

      // Cache the result
      cache.set(assetId, {
        width: dimensions.width,
        height: dimensions.height,
        timestamp: Date.now()
      });

      // Clean old cache entries (basic cleanup)
      if (cache.size > 1000) {
        const now = Date.now();
        for (const [key, value] of cache.entries()) {
          if (now - value.timestamp > CACHE_DURATION) {
            cache.delete(key);
          }
        }
      }

      return res.json({
        width: dimensions.width,
        height: dimensions.height
      });

    } catch (fetchError) {
      const errorMessage = axios.isAxiosError(fetchError) 
        ? `Failed to fetch asset: ${fetchError.response?.status || 'Network error'}`
        : 'Failed to process image';

      if (axios.isAxiosError(fetchError) && fetchError.response?.status === 404) {
        return res.status(404).json({ error: 'Asset not found or not accessible' });
      }

      return res.status(500).json({ error: errorMessage });
    }

  } catch (error) {
    console.error('Error in getImageSize:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}