import { type ImageRequest, type InsertImageRequest } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getImageRequest(id: string): Promise<ImageRequest | undefined>;
  getImageRequestByAssetId(assetId: string): Promise<ImageRequest | undefined>;
  createImageRequest(request: InsertImageRequest): Promise<ImageRequest>;
  updateImageRequest(id: string, updates: Partial<ImageRequest>): Promise<ImageRequest | undefined>;
}

export class MemStorage implements IStorage {
  private requests: Map<string, ImageRequest>;
  private assetIdIndex: Map<string, string>; // assetId -> id mapping

  constructor() {
    this.requests = new Map();
    this.assetIdIndex = new Map();
  }

  async getImageRequest(id: string): Promise<ImageRequest | undefined> {
    return this.requests.get(id);
  }

  async getImageRequestByAssetId(assetId: string): Promise<ImageRequest | undefined> {
    const id = this.assetIdIndex.get(assetId);
    if (!id) return undefined;
    return this.requests.get(id);
  }

  async createImageRequest(insertRequest: InsertImageRequest): Promise<ImageRequest> {
    const id = randomUUID();
    const request: ImageRequest = {
      ...insertRequest,
      id,
      width: null,
      height: null,
      error: null,
      requestedAt: new Date(),
    };
    this.requests.set(id, request);
    this.assetIdIndex.set(insertRequest.assetId, id);
    return request;
  }

  async updateImageRequest(id: string, updates: Partial<ImageRequest>): Promise<ImageRequest | undefined> {
    const existing = this.requests.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
    this.requests.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
