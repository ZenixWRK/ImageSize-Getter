import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface ImageSizeResponse {
  width: number;
  height: number;
}

interface ApiError {
  error: string;
}

export default function Home() {
  const [assetId, setAssetId] = useState("");
  const [lastResponse, setLastResponse] = useState<ImageSizeResponse | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const { toast } = useToast();

  // Health check query
  const { data: healthData } = useQuery({
    queryKey: ['/api/health'],
    refetchInterval: 30000, // Check every 30 seconds
  });

  const imageSizeMutation = useMutation({
    mutationFn: async (assetId: string) => {
      const response = await apiRequest('GET', `/api/getImageSize?assetId=${assetId}`);
      return await response.json();
    },
    onSuccess: (data: ImageSizeResponse) => {
      setLastResponse(data);
      setLastError(null);
      toast({
        title: "Success",
        description: `Image dimensions: ${data.width} × ${data.height}`,
      });
    },
    onError: (error: any) => {
      let errorMessage = "Failed to fetch image size";
      try {
        if (error.message) {
          const match = error.message.match(/\d+: (.+)/);
          if (match) {
            const parsedError = JSON.parse(match[1]) as ApiError;
            errorMessage = parsedError.error;
          }
        }
      } catch {
        // Use default error message
      }
      setLastError(errorMessage);
      setLastResponse(null);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetId.trim()) {
      toast({
        title: "Error",
        description: "Please enter an Asset ID",
        variant: "destructive",
      });
      return;
    }
    imageSizeMutation.mutate(assetId.trim());
  };

  const loadExample = (exampleId: string) => {
    setAssetId(exampleId);
  };

  const examples = [
    { name: "Roblox Avatar Decal", id: "123456789" },
    { name: "Game Icon", id: "987654321" },
    { name: "Texture Asset", id: "456789123" }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <i className="fas fa-image text-white text-lg"></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Roblox Image Size API</h1>
                <p className="text-sm text-slate-500">Fast asset dimension lookup for Roblox developers</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-emerald-50 px-3 py-1 rounded-full">
                <div className={`w-2 h-2 rounded-full ${healthData ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                <span className={`text-sm font-medium ${healthData ? 'text-emerald-700' : 'text-red-700'}`}>
                  {healthData ? 'API Online' : 'API Offline'}
                </span>
              </div>
              <Button className="bg-blue-600 text-white hover:bg-blue-700">
                <i className="fab fa-github mr-2"></i>GitHub
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* API Testing Panel */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-play-circle text-blue-600 mr-3"></i>
                  Test API Endpoint
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={handleSubmit}>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Asset ID</label>
                    <div className="flex space-x-3">
                      <Input 
                        type="text" 
                        value={assetId}
                        onChange={(e) => setAssetId(e.target.value)}
                        placeholder="Enter Roblox Asset ID (e.g., 12345678)"
                        className="flex-1"
                        disabled={imageSizeMutation.isPending}
                      />
                      <Button 
                        type="submit"
                        className="bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap"
                        disabled={imageSizeMutation.isPending}
                      >
                        {imageSizeMutation.isPending ? "Loading..." : "Get Size"}
                      </Button>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">Try: 1234567890 for testing</p>
                  </div>
                </form>

                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-slate-700">Response</h3>
                    <div className="flex items-center space-x-2">
                      {lastResponse && (
                        <>
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                          <span className="text-xs text-emerald-600 font-medium">200 OK</span>
                        </>
                      )}
                      {lastError && (
                        <>
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          <span className="text-xs text-red-600 font-medium">Error</span>
                        </>
                      )}
                      {!lastResponse && !lastError && !imageSizeMutation.isPending && (
                        <>
                          <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                          <span className="text-xs text-slate-600 font-medium">Ready</span>
                        </>
                      )}
                    </div>
                  </div>
                  <pre className="bg-slate-900 text-green-400 p-4 rounded-lg text-sm font-mono overflow-x-auto min-h-[100px] flex items-center">
                    {imageSizeMutation.isPending && (
                      <span className="text-yellow-400">Loading...</span>
                    )}
                    {lastResponse && JSON.stringify(lastResponse, null, 2)}
                    {lastError && (
                      <span className="text-red-400">{JSON.stringify({ error: lastError }, null, 2)}</span>
                    )}
                    {!lastResponse && !lastError && !imageSizeMutation.isPending && (
                      <span className="text-slate-500">Enter an Asset ID and click "Get Size" to see results</span>
                    )}
                  </pre>
                </div>

                {lastResponse && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{lastResponse.width}</div>
                      <div className="text-sm text-blue-700">Width (px)</div>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{lastResponse.height}</div>
                      <div className="text-sm text-blue-700">Height (px)</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Examples */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-zap text-yellow-500 mr-3"></i>
                  Quick Examples
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {examples.map((example, index) => (
                  <div 
                    key={index}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors"
                    onClick={() => loadExample(example.id)}
                  >
                    <div>
                      <div className="font-medium text-slate-900">{example.name}</div>
                      <div className="text-sm text-slate-500">ID: {example.id}</div>
                    </div>
                    <i className="fas fa-chevron-right text-slate-400"></i>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Documentation */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-book text-green-600 mr-3"></i>
                  API Documentation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-slate-900 mb-2">Endpoint</h3>
                  <div className="bg-slate-900 text-green-400 p-4 rounded-lg font-mono text-sm">
                    GET /api/getImageSize?assetId={"{id}"}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-slate-900 mb-2">Parameters</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="text-left p-3 font-medium text-slate-700 border border-slate-200">Parameter</th>
                          <th className="text-left p-3 font-medium text-slate-700 border border-slate-200">Type</th>
                          <th className="text-left p-3 font-medium text-slate-700 border border-slate-200">Required</th>
                          <th className="text-left p-3 font-medium text-slate-700 border border-slate-200">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="p-3 font-mono text-blue-600 border border-slate-200">assetId</td>
                          <td className="p-3 text-slate-600 border border-slate-200">string</td>
                          <td className="p-3 border border-slate-200">
                            <Badge variant="destructive" className="text-xs">Yes</Badge>
                          </td>
                          <td className="p-3 text-slate-600 border border-slate-200">Roblox asset ID</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-slate-900 mb-2">Response Format</h3>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-slate-700 mb-2">Success (200)</h4>
                      <pre className="bg-slate-900 text-green-400 p-4 rounded-lg text-sm font-mono overflow-x-auto">
{`{
  "width": 1024,
  "height": 1024
}`}
                      </pre>
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-700 mb-2">Error (400/500)</h4>
                      <pre className="bg-slate-900 text-red-400 p-4 rounded-lg text-sm font-mono overflow-x-auto">
{`{
  "error": "No assetId provided"
}`}
                      </pre>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Roblox Integration Code */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fab fa-roblox text-red-500 mr-3"></i>
                  Roblox Lua Example
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <pre className="bg-slate-900 text-slate-300 p-4 rounded-lg text-sm font-mono overflow-x-auto">
{`local HttpService = game:GetService("HttpService")

function getImageSize(assetId)
    local url = "https://your-api-domain.com/api/getImageSize?assetId=" .. assetId
    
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

-- Usage example
local width, height = getImageSize("123456789")
if width and height then
    print("Image size:", width, "x", height)
end`}
                </pre>
                
                <Alert>
                  <i className="fas fa-exclamation-triangle text-yellow-600"></i>
                  <AlertDescription>
                    <div>
                      <strong>Important Notes:</strong>
                      <ul className="mt-2 text-sm space-y-1 list-disc list-inside">
                        <li>Enable HTTP requests in your game settings</li>
                        <li>Always use pcall() for error handling</li>
                        <li>Respect Roblox's HTTP request limits</li>
                        <li>Cache results when possible to improve performance</li>
                      </ul>
                    </div>
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            {/* Features */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-star text-purple-500 mr-3"></i>
                  Features
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { icon: "fas fa-bolt", color: "green", text: "Fast Response Times" },
                    { icon: "fas fa-shield-alt", color: "blue", text: "CORS Enabled" },
                    { icon: "fas fa-code", color: "purple", text: "JSON Responses" },
                    { icon: "fas fa-exclamation-circle", color: "red", text: "Error Handling" }
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className={`w-8 h-8 bg-${feature.color}-100 rounded-lg flex items-center justify-center`}>
                        <i className={`${feature.icon} text-${feature.color}-600 text-sm`}></i>
                      </div>
                      <span className="text-sm text-slate-700">{feature.text}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer Stats */}
        <Card className="mt-12">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">99.9%</div>
                <div className="text-sm text-slate-600">Uptime</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">&lt;100ms</div>
                <div className="text-sm text-slate-600">Avg Response</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">CORS</div>
                <div className="text-sm text-slate-600">Enabled</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600">24/7</div>
                <div className="text-sm text-slate-600">Available</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
