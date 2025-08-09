import React, { createContext, useState, useContext, ReactNode } from 'react';

// Define the template interface
export interface Template {
  id: number;
  name: string;
  category: string;
  image: string;
}

// Define the context interface
interface TemplateContextType {
  selectedTemplate: Template | null;
  setSelectedTemplate: (template: Template | null) => void;
}

// Create the context with default values
const TemplateContext = createContext<TemplateContextType>({
  selectedTemplate: null,
  setSelectedTemplate: () => {}
});

// Create a provider component
export const TemplateProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  return (
    <TemplateContext.Provider value={{ selectedTemplate, setSelectedTemplate }}>
      {children}
    </TemplateContext.Provider>
  );
};

// Create a custom hook to use the template context
export const useTemplate = () => useContext(TemplateContext);