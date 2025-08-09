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
                    <Select>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Choose font" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="arial">Arial</SelectItem>
                        <SelectItem value="helvetica">Helvetica</SelectItem>
                        <SelectItem value="times">Times New Roman</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Font Size</label>
                    <Input type="number" placeholder="24" className="mt-1" />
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

              {selectedTool === "shape" && (
                <>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <Button 
                      variant="outline" 
                      size="sm"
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
                  
                  <div>
                    <label className="text-sm font-medium">Shape Color</label>
                    <div className="flex gap-2 mt-1">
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
                        className="w-12 h-10 p-1"
                      />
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