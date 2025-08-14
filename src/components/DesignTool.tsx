import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Type, Image, Square, Circle, Palette, Download } from "lucide-react";
import { useTemplate } from "@/contexts/TemplateContext";
import { EditableCanvas } from "@/components/EditableCanvas";
import EmojiPicker, { EmojiClickData, Theme } from "emoji-picker-react";

// Import template images
import template1 from "@/assets/Templates/WhatsApp Image 2025-08-09 at 12.52.43 AM.jpeg";
import template2 from "@/assets/Templates/WhatsApp Image 2025-08-09 at 12.52.44 AM.jpeg";
import template3 from "@/assets/Templates/WhatsApp Image 2025-08-09 at 12.52.44 AM (1).jpeg";
import template4 from "@/assets/Templates/WhatsApp Image 2025-08-09 at 12.52.45 AM.jpeg";
import template5 from "@/assets/Templates/WhatsApp Image 2025-08-09 at 12.52.45 AM (1).jpeg";
import template6 from "@/assets/Templates/WhatsApp Image 2025-08-09 at 12.52.45 AM (2).jpeg";


export const DesignTool = () => {
  const [selectedTool, setSelectedTool] = useState("text");
  const [canvasColor, setCanvasColor] = useState("#ffffff");
  const [newTextValue, setNewTextValue] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const { selectedTemplate, setSelectedTemplate } = useTemplate();

  const tools = [
    { id: "text", icon: Type, label: "Text" },
    { id: "image", icon: Image, label: "Image" },
    { id: "shape", icon: Square, label: "Shapes" },
    { id: "background", icon: Palette, label: "Background" }
  ];

  const signTemplates = [
    { id: 1, name: "Warning Sign", category: "Safety", image: template1 },
    { id: 2, name: "Business Hours", category: "Business", image: template2 },
    { id: 3, name: "For Sale", category: "Real Estate", image: template3 },
    { id: 4, name: "No Parking", category: "Traffic", image: template4 },
    { id: 5, name: "Open Sign", category: "Business", image: template5 },
    { id: 6, name: "Custom Template", category: "Miscellaneous", image: template6 }
  ];

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Create Your Custom Design</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Use our professional design tool to create stunning custom signs. Choose from templates or start from scratch.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Templates Sidebar */}
          <Card className="p-4">
            <h3 className="font-semibold mb-4">Templates</h3>
            <div className="grid grid-cols-2 gap-3">
              {signTemplates.map((template) => (
                <div 
                  key={template.id} 
                  className={`border rounded-lg hover:bg-muted cursor-pointer overflow-hidden ${selectedTemplate?.id === template.id ? 'ring-2 ring-primary' : ''}`}
                  onClick={() => setSelectedTemplate(template)}
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <img 
                      src={template.image} 
                      alt={template.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-2">
                    <div className="text-sm font-medium">{template.name}</div>
                    <Badge variant="secondary" className="text-xs mt-1">{template.category}</Badge>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4" size="sm">
              Browse All Templates
            </Button>
          </Card>

          {/* Design Canvas */}
          <div className="lg:col-span-2">
            <EditableCanvas />
          </div>

          {/* Tools Sidebar */}
          <Card className="p-4">
            <h3 className="font-semibold mb-4">Design Tools</h3>
            
            {/* Tool Selection */}
            <div className="grid grid-cols-2 gap-2 mb-6">
              {tools.map((tool) => (
                <Button
                  key={tool.id}
                  variant={selectedTool === tool.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedTool(tool.id)}
                  className="flex flex-col gap-1 h-12"
                >
                  <tool.icon className="w-4 h-4" />
                  <span className="text-xs">{tool.label}</span>
                </Button>
              ))}
            </div>

            {/* Tool Options */}
            <div className="space-y-4">
              {selectedTool === "text" && (
                <>
                  <div>
                    <label className="text-sm font-medium">Add Text</label>
                    <div className="flex gap-2 mt-1">
                      <Input 
                        placeholder="Enter your text" 
                        className="flex-1" 
                        value={newTextValue}
                        onChange={(e) => setNewTextValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newTextValue.trim()) {
                            const canvasRef = document.querySelector('.EditableCanvas');
                            if (canvasRef) {
                              const addTextEvent = new CustomEvent('addText', { detail: newTextValue });
                              canvasRef.dispatchEvent(addTextEvent);
                              setNewTextValue(""); // Clear the input after adding
                            }
                          }
                        }}
                      />
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          if (newTextValue.trim()) {
                            const canvasRef = document.querySelector('.EditableCanvas');
                            if (canvasRef) {
                              const addTextEvent = new CustomEvent('addText', { detail: newTextValue });
                              canvasRef.dispatchEvent(addTextEvent);
                              setNewTextValue(""); // Clear the input after adding
                            }
                          } else {
                            // If no text is entered, add default text
                            const canvasRef = document.querySelector('.EditableCanvas');
                            if (canvasRef) {
                              const addTextEvent = new CustomEvent('addText');
                              canvasRef.dispatchEvent(addTextEvent);
                            }
                          }
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Font Family</label>
                    <Select onValueChange={(value) => {
                      const canvasRef = document.querySelector('.EditableCanvas');
                      if (canvasRef) {
                        const changeFontFamilyEvent = new CustomEvent('changeFontFamily', { detail: value });
                        canvasRef.dispatchEvent(changeFontFamilyEvent);
                      }
                    }}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Choose font" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Arial">Arial</SelectItem>
                        <SelectItem value="Helvetica">Helvetica</SelectItem>
                        <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                        <SelectItem value="Georgia">Georgia</SelectItem>
                        <SelectItem value="Verdana">Verdana</SelectItem>
                        <SelectItem value="Courier New">Courier New</SelectItem>
                        <SelectItem value="Tahoma">Tahoma</SelectItem>
                        <SelectItem value="Trebuchet MS">Trebuchet MS</SelectItem>
                        <SelectItem value="Impact">Impact</SelectItem>
                        <SelectItem value="Comic Sans MS">Comic Sans MS</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Font Size</label>
                    <Input 
                      type="number" 
                      placeholder="24" 
                      className="mt-1" 
                      onChange={(e) => {
                        const canvasRef = document.querySelector('.EditableCanvas');
                        if (canvasRef && e.target.value) {
                          const changeFontSizeEvent = new CustomEvent('changeFontSize', { detail: parseInt(e.target.value) });
                          canvasRef.dispatchEvent(changeFontSizeEvent);
                        }
                      }}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Text Color</label>
                    <div className="flex gap-2 mt-1">
                      <Input 
                        type="color" 
                        defaultValue="#000000"
                        onChange={(e) => {
                          const canvasRef = document.querySelector('.EditableCanvas');
                          if (canvasRef) {
                            const changeTextColorEvent = new CustomEvent('changeTextColor', { detail: e.target.value });
                            canvasRef.dispatchEvent(changeTextColorEvent);
                          }
                        }}
                        className="w-12 h-10 p-1"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Text Formatting</label>
                    <div className="flex gap-2 mt-1">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          const canvasRef = document.querySelector('.EditableCanvas');
                          if (canvasRef) {
                            const toggleBoldEvent = new CustomEvent('toggleBold');
                            canvasRef.dispatchEvent(toggleBoldEvent);
                          }
                        }}
                      >
                        <span className="font-bold">B</span>
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          const canvasRef = document.querySelector('.EditableCanvas');
                          if (canvasRef) {
                            const toggleItalicEvent = new CustomEvent('toggleItalic');
                            canvasRef.dispatchEvent(toggleItalicEvent);
                          }
                        }}
                      >
                        <span className="italic">I</span>
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          const canvasRef = document.querySelector('.EditableCanvas');
                          if (canvasRef) {
                            const toggleUnderlineEvent = new CustomEvent('toggleUnderline');
                            canvasRef.dispatchEvent(toggleUnderlineEvent);
                          }
                        }}
                      >
                        <span className="underline">U</span>
                      </Button>
                    </div>
                  </div>
                </>
              )}

              {selectedTool === "background" && (
                <>
                  <div>
                    <label className="text-sm font-medium">Background Color</label>
                    <div className="flex gap-2 mt-1">
                      <Input 
                        type="color" 
                        value={canvasColor}
                        onChange={(e) => {
                          setCanvasColor(e.target.value);
                          const canvasRef = document.querySelector('.EditableCanvas');
                          if (canvasRef) {
                            const changeColorEvent = new CustomEvent('canvasBackgroundChange', { detail: e.target.value });
                            document.dispatchEvent(changeColorEvent);
                          }
                        }}
                        className="w-12 h-10 p-1"
                      />
                      <Input 
                        value={canvasColor}
                        onChange={(e) => {
                          setCanvasColor(e.target.value);
                          const canvasRef = document.querySelector('.EditableCanvas');
                          if (canvasRef) {
                            const changeColorEvent = new CustomEvent('canvasBackgroundChange', { detail: e.target.value });
                            document.dispatchEvent(changeColorEvent);
                          }
                        }}
                        className="flex-1"
                      />
                    </div>
                  </div>
                </>
              )}

              {selectedTool === "image" && (
                <>
                  <div>
                    <label className="text-sm font-medium">Upload Image</label>
                    <div 
                      className="mt-2 p-4 border-2 border-dashed rounded-md hover:bg-gray-50 transition-colors cursor-pointer"
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.classList.add('bg-gray-50', 'border-primary');
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.classList.remove('bg-gray-50', 'border-primary');
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        e.currentTarget.classList.remove('bg-gray-50', 'border-primary');
                        
                        const file = e.dataTransfer.files?.[0];
                         if (file && file.type.startsWith('image/')) {
                           const reader = new FileReader();
                           reader.onload = (event) => {
                             const imageUrl = event.target?.result as string;
                             setImagePreview(imageUrl);
                           };
                           reader.readAsDataURL(file);
                         }
                      }}
                    >
                      <input
                        type="file"
                        id="image-upload"
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              const imageUrl = event.target?.result as string;
                              setImagePreview(imageUrl);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Image className="w-8 h-8 text-gray-400" />
                        <div className="text-center">
                          <p className="text-sm font-medium">Drag and drop an image here</p>
                          <p className="text-xs text-gray-500 mt-1">or click to browse files</p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="mt-2"
                          onClick={() => {
                            document.getElementById('image-upload')?.click();
                          }}
                        >
                          Browse Files
                        </Button>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Supported formats: JPG, PNG, GIF, SVG</p>
                    
                    {/* Emoji Section */}
                    <div className="mt-4">
                      <label className="text-sm font-medium">Emoji Picker</label>
                      <div className="mt-2 border rounded-md overflow-hidden">
                        <EmojiPicker 
                          width="100%"
                          height="300px"
                          theme={Theme.LIGHT}
                          searchDisabled={false}
                          skinTonesDisabled={false}
                          onEmojiClick={(emojiData: EmojiClickData) => {
                            const canvasRef = document.querySelector('.EditableCanvas');
                            if (canvasRef) {
                              // Use the emoji image URL from the emoji-picker-react
                              const addImageEvent = new CustomEvent('addImage', { 
                                detail: { 
                                  src: `https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/${emojiData.unified}.png`, 
                                  alt: emojiData.names[0] || 'Emoji'
                                } 
                              });
                              canvasRef.dispatchEvent(addImageEvent);
                            }
                          }}
                        />
                      </div>
                    </div>
                    
                    {imagePreview && (
                      <div className="mt-4 p-3 bg-white rounded-lg shadow-sm border">
                        <h4 className="text-sm font-medium mb-2">Image Preview</h4>
                        <div className="relative aspect-video bg-gray-100 rounded-md overflow-hidden">
                          <img 
                            src={imagePreview} 
                            alt="Preview" 
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex justify-between mt-3">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setImagePreview("")}
                          >
                            Cancel
                          </Button>
                          <Button 
                            size="sm"
                            onClick={() => {
                              const canvasRef = document.querySelector('.EditableCanvas');
                              if (canvasRef && imagePreview) {
                                const addImageEvent = new CustomEvent('addImage', { 
                                  detail: { 
                                    src: imagePreview, 
                                    alt: "Uploaded image" 
                                  } 
                                });
                                canvasRef.dispatchEvent(addImageEvent);
                                setImagePreview(""); // Clear preview after adding to canvas
                              }
                            }}
                          >
                            Add to Canvas
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {selectedTool === "shape" && (
                <>
                  <div className="mb-4">
                    <h3 className="text-sm font-medium mb-2">Basic Shapes</h3>
                    <div className="grid grid-cols-3 gap-2 mb-3">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="bg-white shadow-sm hover:bg-gray-50"
                        onClick={() => {
                          const canvasRef = document.querySelector('.EditableCanvas');
                          if (canvasRef) {
                            const addRectangleEvent = new CustomEvent('addShape', { detail: 'rectangle' });
                            canvasRef.dispatchEvent(addRectangleEvent);
                          }
                        }}
                      >
                        <Square className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="bg-white shadow-sm hover:bg-gray-50"
                        onClick={() => {
                          const canvasRef = document.querySelector('.EditableCanvas');
                          if (canvasRef) {
                            const addCircleEvent = new CustomEvent('addShape', { detail: 'circle' });
                            canvasRef.dispatchEvent(addCircleEvent);
                          }
                        }}
                      >
                        <Circle className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="bg-white shadow-sm hover:bg-gray-50"
                        onClick={() => {
                          const canvasRef = document.querySelector('.EditableCanvas');
                          if (canvasRef) {
                            const addTriangleEvent = new CustomEvent('addShape', { detail: 'triangle' });
                            canvasRef.dispatchEvent(addTriangleEvent);
                          }
                        }}
                      >
                        ▲
                      </Button>
                    </div>
                    
                    <h3 className="text-sm font-medium mb-2">Premium Shapes</h3>
                    <div className="grid grid-cols-3 gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="bg-white shadow-sm hover:bg-gray-50"
                        onClick={() => {
                          const canvasRef = document.querySelector('.EditableCanvas');
                          if (canvasRef) {
                            const addDiamondEvent = new CustomEvent('addShape', { detail: 'diamond' });
                            canvasRef.dispatchEvent(addDiamondEvent);
                          }
                        }}
                      >
                        <div className="w-4 h-4 bg-current transform rotate-45"></div>
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="bg-white shadow-sm hover:bg-gray-50"
                        onClick={() => {
                          const canvasRef = document.querySelector('.EditableCanvas');
                          if (canvasRef) {
                            const addOvalEvent = new CustomEvent('addShape', { detail: 'oval' });
                            canvasRef.dispatchEvent(addOvalEvent);
                          }
                        }}
                      >
                        <div className="w-5 h-3 bg-current rounded-full"></div>
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="bg-white shadow-sm hover:bg-gray-50"
                        onClick={() => {
                          const canvasRef = document.querySelector('.EditableCanvas');
                          if (canvasRef) {
                            const addStarEvent = new CustomEvent('addShape', { detail: 'star' });
                            canvasRef.dispatchEvent(addStarEvent);
                          }
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                        </svg>
                      </Button>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-3 bg-white rounded-lg shadow-sm border">
                    <label className="text-sm font-medium">Shape Color</label>
                    <div className="flex gap-2 mt-2">
                      <Input 
                        type="color" 
                        defaultValue="#3b82f6"
                        onChange={(e) => {
                          const canvasRef = document.querySelector('.EditableCanvas');
                          if (canvasRef) {
                            const changeShapeColorEvent = new CustomEvent('changeShapeColor', { detail: e.target.value });
                            canvasRef.dispatchEvent(changeShapeColorEvent);
                          }
                        }}
                        className="w-12 h-10 p-1 border-2"
                      />
                      <div className="flex-1">
                        <div className="grid grid-cols-5 gap-1">
                          {['#FF5252', '#FF4081', '#7C4DFF', '#536DFE', '#448AFF', '#40C4FF', '#18FFFF', '#64FFDA', '#69F0AE', '#B2FF59'].map((color) => (
                            <button
                              key={color}
                              className="w-6 h-6 rounded-full border border-gray-200 shadow-sm hover:scale-110 transition-transform"
                              style={{ backgroundColor: color }}
                              onClick={() => {
                                const canvasRef = document.querySelector('.EditableCanvas');
                                if (canvasRef) {
                                  const changeShapeColorEvent = new CustomEvent('changeShapeColor', { detail: color });
                                  canvasRef.dispatchEvent(changeShapeColorEvent);
                                }
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 pt-4 border-t">
              <Button className="w-full" size="sm">
                Add to Cart - $249.00
              </Button>
              <Button variant="outline" className="w-full mt-2" size="sm">
                Save Design
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};