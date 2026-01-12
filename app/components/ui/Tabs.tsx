'use client';

import React, { useState, createContext, useContext } from 'react';

// Legacy API
interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabsProps {
  tabs?: Tab[];
  defaultTab?: string;
  onTabChange?: (tabId: string) => void;
  children: React.ReactNode;
  // New controlled API
  value?: string;
  onValueChange?: (value: string) => void;
}

interface TabPanelProps {
  id: string;
  activeTab?: string;
  children: React.ReactNode;
}

// Context for new API
const TabsContext = createContext<{
  activeTab: string;
  setActiveTab: (value: string) => void;
} | null>(null);

const useTabsContext = () => {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs components must be used within a Tabs provider');
  }
  return context;
};

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  defaultTab,
  onTabChange,
  children,
  value,
  onValueChange,
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState(value || defaultTab || tabs?.[0]?.id || '');
  
  const activeTab = value !== undefined ? value : internalActiveTab;
  
  const handleTabChange = (tabId: string) => {
    if (value === undefined) {
      setInternalActiveTab(tabId);
    }
    onValueChange?.(tabId);
    onTabChange?.(tabId);
  };

  // New API (without tabs prop)
  if (!tabs) {
    return (
      <TabsContext.Provider value={{ activeTab, setActiveTab: handleTabChange }}>
        <div>{children}</div>
      </TabsContext.Provider>
    );
  }

  // Legacy API (with tabs prop)
  return (
    <div>
      <div className="flex gap-1 p-1 bg-zinc-800/50 rounded-xl mb-4 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-zinc-700 text-zinc-100 shadow-lg'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700/50'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>
      {React.Children.map(children, (child) => {
        if (React.isValidElement<TabPanelProps>(child)) {
          return React.cloneElement(child, { activeTab });
        }
        return child;
      })}
    </div>
  );
};

// New API components
export const TabsList: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className = '' 
}) => {
  return (
    <div className={`flex gap-1 p-1 bg-zinc-800/50 rounded-xl overflow-x-auto ${className}`}>
      {children}
    </div>
  );
};

export const TabsTrigger: React.FC<{ 
  value: string; 
  children: React.ReactNode;
  className?: string;
}> = ({ value, children, className = '' }) => {
  const { activeTab, setActiveTab } = useTabsContext();
  
  return (
    <button
      onClick={() => setActiveTab(value)}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
        activeTab === value
          ? 'bg-zinc-700 text-zinc-100 shadow-lg'
          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-700/50'
      } ${className}`}
    >
      {children}
    </button>
  );
};

export const TabsContent: React.FC<{ 
  value: string; 
  children: React.ReactNode;
  className?: string;
}> = ({ value, children, className = '' }) => {
  const { activeTab } = useTabsContext();
  
  if (value !== activeTab) return null;
  
  return <div className={className}>{children}</div>;
};

// Legacy component
export const TabPanel: React.FC<TabPanelProps> = ({ id, activeTab, children }) => {
  if (id !== activeTab) return null;
  return <div>{children}</div>;
};

export default Tabs;
