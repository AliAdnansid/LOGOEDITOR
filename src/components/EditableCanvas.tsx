import React, { useState, useRef, useEffect, useCallback } from 'react';
import Moveable from 'react-moveable';
import { useTemplate } from '@/contexts/TemplateContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';


interface BaseElement {
  id: string;
  type: string;
  style: {
    position: 'absolute';
    width: string;
    height: string;
    top: string;
    left: string;
    transform: string;
    zIndex?: string;
  };
}

interface ImageElement extends BaseElement {
  type: 'image';
  src: string;
  alt: string;
}

interface TextElement extends BaseElement {
  type: 'text';
  content: string;
  fontFamily: string;
  fontSize: string;
  color: string;
  isBold?: boolean;
  isItalic?: boolean;
  isUnderline?: boolean;
  isEditing?: boolean;
}

interface ShapeElement extends BaseElement {
  type: 'shape';
  shapeType: 'rectangle' | 'circle' | 'triangle' | 'diamond' | 'oval' | 'star';
  backgroundColor: string;
}

type CanvasElement = ImageElement | TextElement | ShapeElement;

export const EditableCanvas = () => {
  const { selectedTemplate, setSelectedTemplate } = useTemplate();
  const [canvasColor, setCanvasColor] = useState('#ffffff');
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<string>('');
  const [selectedTool, setSelectedTool] = useState<string>('select');
  
  // History states for undo/redo functionality
  const [history, setHistory] = useState<CanvasElement[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const canvasRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLElement | null>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  
  // Function to save current state to history
  const saveToHistory = useCallback((newElements: CanvasElement[]) => {
    // If we're not at the end of the history, remove everything after current index
    const newHistory = history.slice(0, historyIndex + 1);
    
    // Create a deep copy of the elements to ensure all properties are properly saved
    const deepCopyElements = newElements.map(el => {
      // Create a deep copy of the element
      return JSON.parse(JSON.stringify(el));
    });
    
    // Add the new state to history
    newHistory.push(deepCopyElements);
    
    // Update history state
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    
    console.log('Saved to history:', deepCopyElements);
    console.log('History length:', newHistory.length);
  }, [history, historyIndex]);
  
  // Undo function
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      
      // Create a deep copy of the elements from history
      const previousState = JSON.parse(JSON.stringify(history[newIndex]));
      setElements(previousState);
      
      console.log('Undo to history index:', newIndex);
      console.log('Restored elements:', previousState);
      
      // Clear selection when undoing
      setSelectedId(null);
    }
  }, [history, historyIndex]);
  
  // Redo function
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      
      // Create a deep copy of the elements from history
      const nextState = JSON.parse(JSON.stringify(history[newIndex]));
      setElements(nextState);
      
      console.log('Redo to history index:', newIndex);
      console.log('Restored elements:', nextState);
      
      // Clear selection when redoing
      setSelectedId(null);
    }
  }, [history, historyIndex]);
  
  // Listen for background color changes from DesignTool
  useEffect(() => {
    const handleBackgroundColorChange = (event: CustomEvent) => {
      const newColor = event.detail;
      setCanvasColor(newColor);
    };
    
    document.addEventListener('canvasBackgroundChange', handleBackgroundColorChange as EventListener);
    
    return () => {
      document.removeEventListener('canvasBackgroundChange', handleBackgroundColorChange as EventListener);
    };
  }, []);

  // Initialize history with empty state when component mounts
  useEffect(() => {
    setHistory([[]]);
    setHistoryIndex(0);
  }, []);
  
  // Add template to canvas when selected
  useEffect(() => {
    if (selectedTemplate) {
      console.log('Template selected:', selectedTemplate);
      
      // Create a unique ID with timestamp to ensure uniqueness
      const templateId = `template-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      console.log('Generated template ID:', templateId);
      
      // Find the highest z-index
      const highestZIndex = elements.reduce((highest, el) => {
        const currentZ = parseInt(el.style.zIndex || '0');
        return currentZ > highest ? currentZ : highest;
      }, 0);
      
      const newElement: ImageElement = {
        id: templateId,
        type: 'image',
        src: selectedTemplate.image,
        alt: selectedTemplate.name,
        style: {
          position: 'absolute',
          width: '200px',
          height: 'auto',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: `${highestZIndex + 1}`
        }
      };
      
      console.log('Created new template element:', newElement);
      
      // Create a deep copy of the current elements array
      const currentElements = JSON.parse(JSON.stringify(elements));
      const newElements = [...currentElements, newElement];
      
      console.log('Setting elements with new template:', newElements);
      setElements(newElements);
      
      // Save to history after a short delay to ensure state is updated
      setTimeout(() => {
        saveToHistory(newElements);
        setSelectedId(templateId);
        console.log('Template added and saved to history');
        
        // Reset selectedTemplate to null to prevent duplicate additions
        // and ensure templates can be properly removed
        setSelectedTemplate(null);
      }, 0);
    }
  }, [selectedTemplate, elements, saveToHistory, setSelectedTemplate]);
  
  // Add text element to canvas
  const addTextElement = (initialText = 'Double click to edit') => {
    // Find the highest z-index
    const highestZIndex = elements.reduce((highest, el) => {
      const currentZ = parseInt(el.style.zIndex || '0');
      return currentZ > highest ? currentZ : highest;
    }, 0);
    
    const newElement: TextElement = {
      id: `text-${Date.now()}`,
      type: 'text',
      content: initialText,
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#000000',
      isBold: false,
      isItalic: false,
      isUnderline: false,
      style: {
        position: 'absolute',
        width: 'auto',
        height: 'auto',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: `${highestZIndex + 1}`
      }
    };
    
    const newElements = [...elements, newElement];
    setElements(newElements);
    saveToHistory(newElements);
    setSelectedId(newElement.id);
  };
  
  // Add shape element to canvas
  const addShapeElement = (shapeType: 'rectangle' | 'circle' | 'triangle') => {
    // Find the highest z-index
    const highestZIndex = elements.reduce((highest, el) => {
      const currentZ = parseInt(el.style.zIndex || '0');
      return currentZ > highest ? currentZ : highest;
    }, 0);
    
    const newElement: ShapeElement = {
      id: `shape-${Date.now()}`,
      type: 'shape',
      shapeType,
      backgroundColor: '#3b82f6',
      style: {
        position: 'absolute',
        width: '100px',
        height: '100px',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: `${highestZIndex + 1}`
      }
    };
    
    const newElements = [...elements, newElement];
    setElements(newElements);
    saveToHistory(newElements);
    setSelectedId(newElement.id);
  };

  // Add image element to canvas
  const addImageElement = (src: string, alt: string) => {
    // Find the highest z-index
    const highestZIndex = elements.reduce((highest, el) => {
      const currentZ = parseInt(el.style.zIndex || '0');
      return currentZ > highest ? currentZ : highest;
    }, 0);
    
    const newElement: ImageElement = {
      id: `image-${Date.now()}`,
      type: 'image',
      src,
      alt,
      style: {
        position: 'absolute',
        width: '200px',
        height: 'auto',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: `${highestZIndex + 1}`
      }
    };
    
    const newElements = [...elements, newElement];
    setElements(newElements);
    saveToHistory(newElements);
    setSelectedId(newElement.id);
  };

  // Update target ref when selected element changes
  useEffect(() => {
    console.log('selectedId changed to:', selectedId);
    if (selectedId) {
      // Use a small timeout to ensure the DOM has been updated
      // This helps with targeting elements that were just added
      setTimeout(() => {
        const element = document.getElementById(selectedId);
        console.log('Found element:', element);
        if (element) {
          targetRef.current = element;
        } else {
          console.warn('Element with ID not found in DOM:', selectedId);
          // If element not found, clear selection to prevent issues
          setSelectedId(null);
          targetRef.current = null;
        }
      }, 50); // Increased timeout to ensure DOM is fully updated
    } else {
      console.log('No element selected');
      targetRef.current = null;
    }
  }, [selectedId]);

  const handleElementClick = (id: string) => {
    console.log('Element clicked with ID:', id);
    setSelectedId(id);
    console.log('Selected ID set to:', id);
    
    // Bring the selected element to the front by updating z-index
    setElements(prevElements => {
      // Find the highest z-index
      const highestZIndex = prevElements.reduce((highest, el) => {
        const currentZ = parseInt(el.style.zIndex || '0');
        return currentZ > highest ? currentZ : highest;
      }, 0);
      
      // Update the z-index of the selected element
      const updatedElements = prevElements.map(el => {
        if (el.id === id) {
          return {
            ...el,
            style: {
              ...el.style,
              zIndex: `${highestZIndex + 1}`
            }
          };
        }
        return el;
      });
      
      // Save the updated elements to history
      setTimeout(() => saveToHistory(updatedElements), 0);
      
      return updatedElements;
    });
  };
  
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    console.log('Canvas clicked, currentTarget:', e.currentTarget, 'target:', e.target);
    // Only deselect if clicking directly on the canvas, not on an element
    if (e.currentTarget === e.target) {
      console.log('Deselecting element, current selectedId:', selectedId);
      setSelectedId(null);
    }
  };
  
  const clearCanvas = () => {
    setElements([]);
    saveToHistory([]);
    setSelectedId(null);
  };
  

  
  const renderElement = (element: CanvasElement) => {
    console.log('Rendering element:', element);
    switch (element.type) {
      case 'image':
        console.log('Rendering image with ID:', element.id);
        return (
          <img
            key={element.id}
            id={element.id}
            src={element.src}
            alt={element.alt}
            style={element.style}
            onClick={(e) => {
              console.log('Image clicked:', element.id);
              e.stopPropagation();
              handleElementClick(element.id);
            }}
            className={`cursor-move ${selectedId === element.id ? 'ring-2 ring-primary' : ''}`}
          />
        );
      case 'text':
        console.log('Rendering text with ID:', element.id);
        return (
          <div
            key={element.id}
            id={element.id}
            style={{
              ...element.style,
              fontFamily: element.fontFamily,
              fontSize: element.fontSize,
              color: element.color,
              fontWeight: element.isBold ? 'bold' : 'normal',
              fontStyle: element.isItalic ? 'italic' : 'normal',
              textDecoration: element.isUnderline ? 'underline' : 'none',
              whiteSpace: 'nowrap',
              display: editingTextId === element.id ? 'none' : 'block'
            }}
            onClick={(e) => {
              console.log('Text clicked:', element.id);
              e.stopPropagation();
              handleElementClick(element.id);
            }}
            onDoubleClick={(e) => {
              console.log('Text double-clicked:', element.id);
              e.stopPropagation();
              // Enter edit mode when double-clicking on text
              setEditingTextId(element.id);
              setEditingText(element.content);
              // Set a small timeout to ensure the input is rendered before focusing
              setTimeout(() => {
                if (textInputRef.current) {
                  textInputRef.current.focus();
                }
              }, 10);
            }}
            className={`cursor-move ${selectedId === element.id ? 'ring-2 ring-primary' : ''}`}
          >
            {element.content}
          </div>
        );
      case 'shape':
        if (element.shapeType === 'rectangle') {
          console.log('Rendering rectangle with ID:', element.id);
          return (
            <div
              key={element.id}
              id={element.id}
              style={{
                ...element.style,
                backgroundColor: element.backgroundColor
              }}
              onClick={(e) => {
                console.log('Rectangle clicked:', element.id);
                e.stopPropagation();
                handleElementClick(element.id);
              }}
              className={`cursor-move ${selectedId === element.id ? 'ring-2 ring-primary' : ''}`}
            />
          );
        } else if (element.shapeType === 'circle') {
          console.log('Rendering circle with ID:', element.id);
          return (
            <div
              key={element.id}
              id={element.id}
              style={{
                ...element.style,
                backgroundColor: element.backgroundColor,
                borderRadius: '50%'
              }}
              onClick={(e) => {
                console.log('Circle clicked:', element.id);
                e.stopPropagation();
                handleElementClick(element.id);
              }}
              className={`cursor-move ${selectedId === element.id ? 'ring-2 ring-primary' : ''}`}
            />
          );
        } else if (element.shapeType === 'triangle') {
          console.log('Rendering triangle with ID:', element.id);
          return (
            <div
              key={element.id}
              id={element.id}
              style={{
                ...element.style,
                position: 'absolute',
                width: '100px',  // Give it a proper width
                height: '100px', // Give it a proper height
                overflow: 'visible'
              }}
              onClick={(e) => {
                console.log('Triangle clicked:', element.id);
                e.stopPropagation();
                handleElementClick(element.id);
              }}
              className={`cursor-move ${selectedId === element.id ? 'ring-2 ring-primary' : ''}`}
            >
              <div
                style={{
                  width: '0',
                  height: '0',
                  borderLeft: '50px solid transparent',
                  borderRight: '50px solid transparent',
                  borderBottom: `100px solid ${element.backgroundColor}`,
                  position: 'absolute',
                  top: '0',
                  left: '0'
                }}
              />
            </div>
          );
        } else if (element.shapeType === 'diamond') {
          console.log('Rendering diamond with ID:', element.id);
          return (
            <div
              key={element.id}
              id={element.id}
              style={{
                ...element.style,
                position: 'absolute',
                width: '100px',
                height: '100px',
                overflow: 'visible'
              }}
              onClick={(e) => {
                console.log('Diamond clicked:', element.id);
                e.stopPropagation();
                handleElementClick(element.id);
              }}
              className={`cursor-move ${selectedId === element.id ? 'ring-2 ring-primary' : ''}`}
            >
              <div
                style={{
                  width: '70px',
                  height: '70px',
                  backgroundColor: element.backgroundColor,
                  position: 'absolute',
                  top: '15px',
                  left: '15px',
                  transform: 'rotate(45deg)',
                  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)'
                }}
              />
            </div>
          );
        } else if (element.shapeType === 'oval') {
          console.log('Rendering oval with ID:', element.id);
          return (
            <div
              key={element.id}
              id={element.id}
              style={{
                ...element.style,
                backgroundColor: element.backgroundColor,
                borderRadius: '50%',
                transform: `${element.style.transform} scaleX(1.5)`,
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)'
              }}
              onClick={(e) => {
                console.log('Oval clicked:', element.id);
                e.stopPropagation();
                handleElementClick(element.id);
              }}
              className={`cursor-move ${selectedId === element.id ? 'ring-2 ring-primary' : ''}`}
            />
          );
        } else if (element.shapeType === 'star') {
          console.log('Rendering star with ID:', element.id);
          return (
            <div
              key={element.id}
              id={element.id}
              style={{
                ...element.style,
                position: 'absolute',
                width: '100px',
                height: '100px',
                overflow: 'visible'
              }}
              onClick={(e) => {
                console.log('Star clicked:', element.id);
                e.stopPropagation();
                handleElementClick(element.id);
              }}
              className={`cursor-move ${selectedId === element.id ? 'ring-2 ring-primary' : ''}`}
            >
              <svg
                width="100"
                height="100"
                viewBox="0 0 100 100"
                style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  filter: 'drop-shadow(0 4px 4px rgba(0, 0, 0, 0.2))'
                }}
              >
                <polygon
                  points="50,0 61.8,35.4 100,35.4 69.1,57.3 80.9,92.7 50,70.7 19.1,92.7 30.9,57.3 0,35.4 38.2,35.4"
                  fill={element.backgroundColor}
                />
              </svg>
            </div>
          );
        }
        return null;
      default:
        return null;
    }
  };

  // Add event listeners for shape and text events from DesignTool
  useEffect(() => {
    const canvasElement = canvasRef.current;
    
    if (canvasElement) {
      // Add class for targeting from DesignTool
      canvasElement.classList.add('EditableCanvas');
      
      // Event listener for adding shapes
      const handleAddShape = (event: CustomEvent) => {
        const shapeType = event.detail as 'rectangle' | 'circle' | 'triangle';
        setSelectedTool(shapeType);
        addShapeElement(shapeType);
      };
      
      // Event listener for adding text
      const handleAddText = (event: CustomEvent) => {
        setSelectedTool('text');
        const initialText = event.detail || 'Double click to edit';
        addTextElement(initialText);
      };
      
      // Event listener for editing text
      const handleEditText = (event: CustomEvent) => {
        const newText = event.detail;
        if (selectedId) {
          // Update the selected text element
          const newElements = elements.map(el => {
            if (el.id === selectedId && el.type === 'text') {
              return { ...el, content: newText };
            }
            return el;
          });
          setElements(newElements);
          saveToHistory(newElements);
        }
      };

      // Event listener for changing text color
      const handleChangeTextColor = (event: CustomEvent) => {
        const newColor = event.detail;
        if (selectedId) {
          // Update the selected text element's color
          const newElements = elements.map(el => {
            if (el.id === selectedId && el.type === 'text') {
              return { ...el, color: newColor };
            }
            return el;
          });
          setElements(newElements);
          saveToHistory(newElements);
        }
      };

      // Event listener for changing shape color
      const handleChangeShapeColor = (event: CustomEvent) => {
        const newColor = event.detail;
        if (selectedId) {
          // Update the selected shape element's color
          const newElements = elements.map(el => {
            if (el.id === selectedId && el.type === 'shape') {
              return { ...el, backgroundColor: newColor };
            }
            return el;
          });
          setElements(newElements);
          saveToHistory(newElements);
        }
      };

      // Event listener for changing font family
      const handleChangeFontFamily = (event: CustomEvent) => {
        const newFontFamily = event.detail;
        if (selectedId) {
          // Update the selected text element's font family
          const newElements = elements.map(el => {
            if (el.id === selectedId && el.type === 'text') {
              return { ...el, fontFamily: newFontFamily };
            }
            return el;
          });
          setElements(newElements);
          saveToHistory(newElements);
        }
      };

      // Event listener for changing font size
      const handleChangeFontSize = (event: CustomEvent) => {
        const newFontSize = event.detail;
        if (selectedId) {
          // Update the selected text element's font size
          const newElements = elements.map(el => {
            if (el.id === selectedId && el.type === 'text') {
              return { ...el, fontSize: newFontSize };
            }
            return el;
          });
          setElements(newElements);
          saveToHistory(newElements);
        }
      };

      // Event listener for toggling bold
      const handleToggleBold = (event: CustomEvent) => {
        if (selectedId) {
          // Toggle the selected text element's bold state
          const newElements = elements.map(el => {
            if (el.id === selectedId && el.type === 'text') {
              return { ...el, isBold: !el.isBold };
            }
            return el;
          });
          setElements(newElements);
          saveToHistory(newElements);
        }
      };

      // Event listener for toggling italic
      const handleToggleItalic = (event: CustomEvent) => {
        if (selectedId) {
          // Toggle the selected text element's italic state
          const newElements = elements.map(el => {
            if (el.id === selectedId && el.type === 'text') {
              return { ...el, isItalic: !el.isItalic };
            }
            return el;
          });
          setElements(newElements);
          saveToHistory(newElements);
        }
      };

      // Event listener for toggling underline
      const handleToggleUnderline = (event: CustomEvent) => {
        if (selectedId) {
          // Toggle the selected text element's underline state
          const newElements = elements.map(el => {
            if (el.id === selectedId && el.type === 'text') {
              return { ...el, isUnderline: !el.isUnderline };
            }
            return el;
          });
          setElements(newElements);
          saveToHistory(newElements);
        }
      };
      
      // Event listener for adding images
      const handleAddImage = (event: CustomEvent) => {
        const { src, alt } = event.detail;
        addImageElement(src, alt);
      };

      // Add event listeners
      canvasElement.addEventListener('addShape', handleAddShape as EventListener);
      canvasElement.addEventListener('addText', handleAddText);
      canvasElement.addEventListener('editText', handleEditText as EventListener);
      canvasElement.addEventListener('changeTextColor', handleChangeTextColor as EventListener);
      canvasElement.addEventListener('changeShapeColor', handleChangeShapeColor as EventListener);
      canvasElement.addEventListener('changeFontFamily', handleChangeFontFamily as EventListener);
      canvasElement.addEventListener('changeFontSize', handleChangeFontSize as EventListener);
      canvasElement.addEventListener('toggleBold', handleToggleBold as EventListener);
      canvasElement.addEventListener('toggleItalic', handleToggleItalic as EventListener);
      canvasElement.addEventListener('toggleUnderline', handleToggleUnderline as EventListener);
      canvasElement.addEventListener('addImage', handleAddImage as EventListener);
      
      // Clean up event listeners
      return () => {
        canvasElement.removeEventListener('addShape', handleAddShape as EventListener);
        canvasElement.removeEventListener('addText', handleAddText);
        canvasElement.removeEventListener('editText', handleEditText as EventListener);
        canvasElement.removeEventListener('changeTextColor', handleChangeTextColor as EventListener);
        canvasElement.removeEventListener('changeShapeColor', handleChangeShapeColor as EventListener);
        canvasElement.removeEventListener('changeFontFamily', handleChangeFontFamily as EventListener);
        canvasElement.removeEventListener('changeFontSize', handleChangeFontSize as EventListener);
        canvasElement.removeEventListener('toggleBold', handleToggleBold as EventListener);
        canvasElement.removeEventListener('toggleItalic', handleToggleItalic as EventListener);
        canvasElement.removeEventListener('toggleUnderline', handleToggleUnderline as EventListener);
        canvasElement.removeEventListener('addImage', handleAddImage as EventListener);
      };
    }
  }, [canvasRef, selectedId]);

  return (
    <Card className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold">Design Canvas</h3>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleUndo}
            disabled={historyIndex <= 0}
          >
            Undo
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
          >
            Redo
          </Button>
          {selectedId && (
            <Button 
              variant="destructive" 
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                
                // Delete the selected element
                console.log('Deleting element with ID:', selectedId);
                console.log('Current elements before deletion:', elements);
                
                // Find the element to be deleted
                const elementToDelete = elements.find(el => el.id === selectedId);
                console.log('Element to delete:', elementToDelete);
                
                if (elementToDelete) {
                  // Create a deep copy of the current elements array
                  const currentElements = JSON.parse(JSON.stringify(elements));
                  const newElements = currentElements.filter(el => el.id !== selectedId);
                  
                  console.log('Filtered elements after deletion:', newElements);
                  
                  // Clear selection first to prevent any issues with Moveable
                  setSelectedId(null);
                  targetRef.current = null;
                  
                  // Update the state after a small delay to ensure selection is cleared
                  setTimeout(() => {
                    setElements(newElements);
                    
                    // Save to history
                    saveToHistory(newElements);
                    console.log('After deletion, saved to history. Elements:', newElements);
                  }, 10);
                } else {
                  console.error('Could not find element with ID:', selectedId);
                }
              }}
            >
              Delete
            </Button>
          )}
        </div>
      </div>
      
      {/* Design Tools */}
      <div className="flex gap-2 mb-4">
        <Button 
          variant={selectedTool === 'select' ? "default" : "outline"} 
          size="sm"
          onClick={() => setSelectedTool('select')}
        >
          Select
        </Button>
      </div>
      
      {/* Canvas Area */}
      <div 
        ref={canvasRef}
        className="w-full h-96 border-2 border-dashed border-muted-foreground/30 rounded-lg relative overflow-hidden"
        style={{ backgroundColor: canvasColor }}
        onClick={handleCanvasClick}
      >
        {elements.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-center">
            <div>
              <div className="text-4xl font-bold text-foreground mb-2">YOUR DESIGN</div>
              <div className="text-muted-foreground">Click to add text, images, or shapes</div>
            </div>
          </div>
        )}

{/* Debug log for elements mapping */}
{null}
        {elements.map(renderElement)}
        
        {/* Text editing input */}
        {editingTextId && (
          <Input
            ref={textInputRef}
            value={editingText}
            onChange={(e) => setEditingText(e.target.value)}
            onBlur={() => {
              // Save the edited text
              const newElements = elements.map(el => {
                if (el.id === editingTextId && el.type === 'text') {
                  return { ...el, content: editingText };
                }
                return el;
              });
              setElements(newElements);
              saveToHistory(newElements);
              setEditingTextId(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                e.currentTarget.blur(); // Save on Enter
              } else if (e.key === 'Escape') {
                setEditingTextId(null); // Cancel on Escape
              }
            }}
            style={{
              position: 'absolute',
              zIndex: 1000,
              ...(elements.find(el => el.id === editingTextId)?.style || {}),
              width: 'auto',
              minWidth: '200px'
            }}
            className="p-1 border-primary"
            autoFocus
          />
        )}

        {selectedId && (
          <Moveable
            target={targetRef.current}
            container={canvasRef.current}
            draggable={true}
            resizable={true}
            rotatable={true}
            snappable={true}
            keepRatio={false}
            throttleResize={1}
            renderDirections={['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se']}
            edge={false}
            zoom={1}
            origin={true}
            padding={{ left: 0, top: 0, right: 0, bottom: 0 }}
            onRenderStart={({ target }) => {
              console.log('Moveable render start for element ID:', selectedId);
              // Ensure the element is properly targeted, especially after undo/redo
              if (!target && selectedId) {
                const element = document.getElementById(selectedId);
                if (element) {
                  targetRef.current = element;
                  
                  // Initialize position data from the element's style
                  const style = window.getComputedStyle(element);
                  const transform = style.transform;
                  
                  // Extract translation values from the transform matrix
                  if (transform && transform !== 'none') {
                    const matrix = new DOMMatrix(transform);
                    element.dataset.x = String(matrix.e); // translateX
                    element.dataset.y = String(matrix.f); // translateY
                  } else {
                    // If no transform, use the element's position
                    const left = parseInt(style.left) || 0;
                    const top = parseInt(style.top) || 0;
                    element.dataset.x = String(left);
                    element.dataset.y = String(top);
                    
                    // Fallback to getBoundingClientRect if left/top are not set
                    if (left === 0 && top === 0) {
                      const rect = element.getBoundingClientRect();
                      const containerRect = canvasRef.current?.getBoundingClientRect() || { left: 0, top: 0 };
                      element.dataset.x = String(rect.left - containerRect.left);
                      element.dataset.y = String(rect.top - containerRect.top);
                    }
                  }
                  
                  // Set z-index to bring selected element to front
                  const highestZIndex = elements.reduce((highest, el) => {
                    const currentZ = parseInt(el.style.zIndex || '0');
                    return currentZ > highest ? currentZ : highest;
                  }, 0);
                  element.style.zIndex = String(highestZIndex + 1);
                  
                  return { target: element };
                } else {
                  console.warn('Element not found in DOM during render start');
                  setSelectedId(null);
                  return { target: null };
                }
              }
              
              // Initialize position data for the target if it exists
              if (target) {
                const style = window.getComputedStyle(target);
                const transform = style.transform;
                
                // Extract translation values from the transform matrix
                if (transform && transform !== 'none') {
                  const matrix = new DOMMatrix(transform);
                  target.dataset.x = String(matrix.e); // translateX
                  target.dataset.y = String(matrix.f); // translateY
                } else {
                  // If no transform, use the element's position
                  const left = parseInt(style.left) || 0;
                  const top = parseInt(style.top) || 0;
                  target.dataset.x = String(left);
                  target.dataset.y = String(top);
                  
                  // Fallback to getBoundingClientRect if left/top are not set
                  if (left === 0 && top === 0) {
                    const rect = target.getBoundingClientRect();
                    const containerRect = canvasRef.current?.getBoundingClientRect() || { left: 0, top: 0 };
                    target.dataset.x = String(rect.left - containerRect.left);
                    target.dataset.y = String(rect.top - containerRect.top);
                  }
                }
                
                // Set z-index to bring selected element to front
                const highestZIndex = elements.reduce((highest, el) => {
                  const currentZ = parseInt(el.style.zIndex || '0');
                  return currentZ > highest ? currentZ : highest;
                }, 0);
                target.style.zIndex = String(highestZIndex + 1);
              }
              
              return { target };
            }}
            onDragEnd={({ target, isDrag, lastEvent }) => {
              // Save state after drag ends
              console.log('Drag ended for element ID:', selectedId);
              
              if (!target || !selectedId || !isDrag) {
                console.warn('No target, selectedId, or not a drag event in onDragEnd');
                return;
              }
              
              try {
                // Get the final position from the dataset
                const x = parseFloat(target.dataset.x || '0');
                const y = parseFloat(target.dataset.y || '0');
                
                // Extract any existing rotation from the current transform
                const currentTransform = target.style.transform || '';
                const rotateMatch = currentTransform.match(/rotate\([^)]*\)/);
                const rotateValue = rotateMatch ? rotateMatch[0] : 'rotate(0deg)';
                
                // Create a transform that preserves rotation but updates translation
                const translateValue = `translate(${x}px, ${y}px)`;
                const newTransform = `${translateValue} ${rotateValue}`;
                
                console.log('Final position:', { x, y, transform: newTransform });
                
                const newElements = elements.map(el => {
                  if (el.id === selectedId) {
                    // Create a deep copy of the element's style with updated transform
                    const newStyle = {
                      ...el.style,
                      transform: newTransform
                    };
                    
                    return {
                      ...el,
                      style: newStyle
                    };
                  }
                  return el;
                });
                
                setElements(newElements);
                saveToHistory(newElements);
              } catch (error) {
                console.error('Error in onDragEnd handler:', error);
              }
            }}
            onDrag={({ target, transform, beforeTranslate, delta }) => {
                if (!target) {
                  console.warn('No target in onDrag');
                  return;
                }
                
                try {
                  // Get the current position from the element's style or dataset
                  const currentX = parseFloat(target.dataset.x || '0');
                  const currentY = parseFloat(target.dataset.y || '0');
                  
                  // Calculate the new position by adding the delta
                  const newX = currentX + delta[0];
                  const newY = currentY + delta[1];
                  
                  // Extract any existing rotation from the current transform
                  const currentTransform = target.style.transform || '';
                  const rotateMatch = currentTransform.match(/rotate\([^)]*\)/);
                  const rotateValue = rotateMatch ? rotateMatch[0] : 'rotate(0deg)';
                  
                  // Create a transform that preserves rotation but updates translation
                  const translateValue = `translate(${newX}px, ${newY}px)`;
                  const newTransform = `${translateValue} ${rotateValue}`;
                  
                  // Apply the new transform
                  target.style.transform = newTransform;
                  
                  // Store the position data for more accurate positioning
                  target.dataset.x = String(newX);
                  target.dataset.y = String(newY);
                  
                  // Ensure the element being dragged stays on top
                  if (selectedId) {
                    // Find the highest z-index among all elements
                    const highestZIndex = elements.reduce((highest, el) => {
                      const currentZ = parseInt(el.style.zIndex || '0');
                      return currentZ > highest ? currentZ : highest;
                    }, 0);
                    
                    // Only update if the current element doesn't already have the highest z-index
                    const currentZIndex = parseInt(target.style.zIndex || '0');
                    if (currentZIndex <= highestZIndex) {
                      target.style.zIndex = `${highestZIndex + 1}`;
                      
                      // Update the elements state to reflect the new z-index
                      setElements(prevElements => {
                        return prevElements.map(el => {
                          if (el.id === selectedId) {
                            return {
                              ...el,
                              style: {
                                ...el.style,
                                zIndex: `${highestZIndex + 1}`
                              }
                            };
                          }
                          return el;
                        });
                      });
                    }
                  }
                  
                  console.log('Dragging element, new transform:', newTransform);
                } catch (error) {
                  console.error('Error in onDrag handler:', error);
                }
              }}
            onResizeEnd={({ target, isDrag, lastEvent }) => {
              // Save state after resize ends
              console.log('Resize ended for element ID:', selectedId);
              
              if (!target || !selectedId) {
                console.warn('No target or selectedId in onResizeEnd');
                return;
              }
              
              // Ensure width and height have px units
              const width = target.style.width.includes('px') ? target.style.width : `${(target as HTMLElement).offsetWidth}px`;
              const height = target.style.height.includes('px') ? target.style.height : `${(target as HTMLElement).offsetHeight}px`;
              
              console.log('Target dimensions:', {
                width,
                height,
                transform: target.style.transform
              });
              
              const newElements = elements.map(el => {
                if (el.id === selectedId) {
                  // Create a deep copy of the element's style with explicit dimensions
                  const newStyle = {
                    ...el.style,
                    width,
                    height,
                    transform: target.style.transform
                  };
                  console.log('Updated style for element:', el.id, newStyle);
                  
                  return {
                    ...el,
                    style: newStyle
                  };
                }
                return el;
              });
              
              setElements(newElements);
              saveToHistory(newElements);
            }}
            onResize={({ target, width, height, delta, drag }) => {
              if (!target) {
                console.warn('No target in onResize');
                return;
              }
              
              try {
                // Always use px units for width and height
                if (delta[0]) target.style.width = `${width}px`;
                if (delta[1]) target.style.height = `${height}px`;
                
                // Extract any existing rotation from the current transform
                const currentTransform = target.style.transform || '';
                const rotateMatch = currentTransform.match(/rotate\([^)]*\)/);
                const rotateValue = rotateMatch ? rotateMatch[0] : 'rotate(0deg)';
                
                // If there's a drag component during resize, update position too
                if (drag) {
                  const { beforeTranslate } = drag;
                  
                  // Store the position data for more accurate positioning
                  target.dataset.x = String(beforeTranslate[0]);
                  target.dataset.y = String(beforeTranslate[1]);
                  
                  // Create a transform that preserves rotation but updates translation
                  const translateValue = `translate(${beforeTranslate[0]}px, ${beforeTranslate[1]}px)`;
                  const newTransform = `${translateValue} ${rotateValue}`;
                  
                  // Apply the new transform
                  target.style.transform = newTransform;
                  
                  // Also update the left/top properties to ensure consistent positioning
                  target.style.left = `${beforeTranslate[0]}px`;
                  target.style.top = `${beforeTranslate[1]}px`;
                } else {
                  // If no drag component, just preserve the current position and rotation
                  const x = parseFloat(target.dataset.x || '0');
                  const y = parseFloat(target.dataset.y || '0');
                  
                  // Create a transform that preserves rotation and current position
                  const translateValue = `translate(${x}px, ${y}px)`;
                  const newTransform = `${translateValue} ${rotateValue}`;
                  
                  // Apply the new transform
                  target.style.transform = newTransform;
                }
                
                console.log('Resizing element:', {
                  width: target.style.width,
                  height: target.style.height,
                  transform: target.style.transform
                });
              } catch (error) {
                console.error('Error in onResize handler:', error);
              }
            }}
            onRotateEnd={({ target, isDrag, lastEvent }) => {
              // Save state after rotation ends
              console.log('Rotate ended for element ID:', selectedId);
              
              if (!target || !selectedId) {
                console.warn('No target or selectedId in onRotateEnd');
                return;
              }
              
              try {
                // Extract the current transform components
                const currentTransform = target.style.transform || '';
                
                // Extract rotation and translation components
                const rotateMatch = currentTransform.match(/rotate\([^)]*\)/);
                const rotateValue = rotateMatch ? rotateMatch[0] : 'rotate(0deg)';
                
                // Get the position from dataset (which should be maintained during rotation)
                const x = parseFloat(target.dataset.x || '0');
                const y = parseFloat(target.dataset.y || '0');
                
                // Create a transform that combines translation and rotation
                const translateValue = `translate(${x}px, ${y}px)`;
                const newTransform = `${translateValue} ${rotateValue}`;
                
                console.log('Target rotation transform:', newTransform);
                
                // Apply the transform to the DOM element
                target.style.transform = newTransform;
                
                const newElements = elements.map(el => {
                  if (el.id === selectedId) {
                    // Create a deep copy of the element's style with updated transform
                    const newStyle = {
                      ...el.style,
                      transform: newTransform,
                      left: `${x}px`,
                      top: `${y}px`
                    };
                    
                    return {
                      ...el,
                      style: newStyle
                    };
                  }
                  return el;
                });
                
                setElements(newElements);
                saveToHistory(newElements);
              } catch (error) {
                console.error('Error in onRotateEnd handler:', error);
              }
            }}
            onRotate={({ target, rotate, dist, transform }) => {
              if (!target) {
                console.warn('No target in onRotate');
                return;
              }
              
              try {
                // Extract the current position from dataset
                const x = parseFloat(target.dataset.x || '0');
                const y = parseFloat(target.dataset.y || '0');
                
                // Create a transform that combines translation and rotation
                // The rotate value comes directly from the event
                const translateValue = `translate(${x}px, ${y}px)`;
                const rotateValue = `rotate(${rotate}deg)`;
                const newTransform = `${translateValue} ${rotateValue}`;
                
                // Apply the new transform
                target.style.transform = newTransform;
                
                console.log('Rotating element, new transform:', newTransform);
              } catch (error) {
                console.error('Error in onRotate handler:', error);
              }
            }}
          />
        )}
      </div>

      <div className="flex justify-between items-center mt-4">
        <div className="text-sm text-muted-foreground">
          Canvas: 12" x 8" • 300 DPI
        </div>
      </div>

      <div className="mt-6 pt-4 border-t flex justify-between">
        <Button variant="outline" size="sm" onClick={clearCanvas}>
          Clear Canvas
        </Button>
        <Button className="" size="sm">
          Save Design
        </Button>
      </div>
    </Card>
  );
};