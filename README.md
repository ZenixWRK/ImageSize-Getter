# Roblox Image Size API

A fast and reliable web service API for Roblox developers to get image asset dimensions. This service is specifically designed to work with Roblox's HttpService and includes CORS support.

## Features

- ⚡ Fast response times with built-in caching
- 🛡️ CORS enabled for Roblox HttpService integration
- 📊 JSON responses with comprehensive error handling
- 🎨 Interactive web interface for testing
- 📚 Complete documentation and Lua examples

## API Endpoints

### Get Image Size
```
GET /api/getImageSize?assetId={id}
```

**Parameters:**
- `assetId` (string, required): Roblox asset ID (numeric)

**Response:**
```json
{
  "width": 1024,
  "height": 1024
}
```

**Error Response:**
```json
{
  "error": "Error message"
}
```

### Health Check
```
GET /api/health
```

## Roblox Integration

```lua
local HttpService = game:GetService("HttpService")

function getImageSize(assetId)
    local url = "https://your-domain.vercel.app/api/getImageSize?assetId=" .. assetId
    
    local success, result = pcall(function()
        return HttpService:GetAsync(url)
    end)
    
    if success then
        local data = HttpService:JSONDecode(result)
        return data.width, data.height
    else
        warn("Failed to get image size:", result)
        return nil, nil
    end
end

-- Usage
local width, height = getImageSize("123456789")
if width and height then
    print("Image size:", width, "x", height)
end
```

## Deployment to Vercel

This project is ready for deployment to Vercel:

1. **Fork/Clone this repository**
2. **Connect to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Vercel will automatically detect the configuration

3. **Deploy:**
   - Vercel will build and deploy automatically
   - Your API will be available at `https://your-project.vercel.app`

## Project Structure

```
├── api/                    # Vercel serverless functions
│   ├── getImageSize.ts    # Main API endpoint
│   └── health.ts          # Health check endpoint
├── client/                # React frontend
│   ├── src/
│   ├── package.json       # Frontend dependencies
│   └── vite.config.ts     # Build configuration
├── vercel.json            # Vercel deployment config
└── README.md
```

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```

## Vercel Limitations

**Free Tier:**
- Function execution timeout: 10 seconds
- Limited monthly invocations
- Cold starts possible

**For high traffic (millions of requests/month):**
- Consider upgrading to Vercel Pro ($20/month)
- Or use alternative hosting like Railway or Render

## Important Notes

- Enable HTTP requests in your Roblox game settings
- Always use `pcall()` for error handling in Roblox
- Respect Roblox's HTTP request limits
- Cache results when possible to improve performance

## License

MIT License - feel free to use in your Roblox projects!