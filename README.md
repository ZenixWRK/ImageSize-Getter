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
    local url = "https://image-size-getter-roblox.vercel.app/api/getImageSize?assetId=" .. assetId
    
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
## License

MIT License - feel free to use in your Roblox projects!
