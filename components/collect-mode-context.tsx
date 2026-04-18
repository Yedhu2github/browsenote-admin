"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";

export interface CollectedItem {
    sentence: string;
    documentUid: string;
}

interface CollectModeContextType {
    isCollecting: boolean;
    setIsCollecting: (v: boolean) => void;
    addCollectedSentence: (sentence: string, documentUid: string) => void;
    removeCollectedSentence: (sentence: string, documentUid: string) => void;
    collectedBuffer: CollectedItem[];
    clearBuffer: () => void;
}

const CollectModeContext = createContext<CollectModeContextType | undefined>(undefined);

export function CollectModeProvider({ children }: { children: ReactNode }) {
    const [isCollecting, setIsCollecting] = useState(false);
    const [collectedBuffer, setCollectedBuffer] = useState<CollectedItem[]>([]);

    const addCollectedSentence = useCallback((sentence: string, documentUid: string) => {
        setCollectedBuffer((prev) => [...prev, { sentence, documentUid }]);
    }, []);

    const removeCollectedSentence = useCallback((sentence: string, documentUid: string) => {
        setCollectedBuffer((prev) => prev.filter(item => !(item.sentence === sentence && item.documentUid === documentUid)));
    }, []);

    const clearBuffer = useCallback(() => {
        setCollectedBuffer([]);
    }, []);

    return (
        <CollectModeContext.Provider
            value={{
                isCollecting,
                setIsCollecting,
                addCollectedSentence,
                removeCollectedSentence,
                collectedBuffer,
                clearBuffer,
            }}
        >
            {children}
        </CollectModeContext.Provider>
    );
}

export function useCollectMode() {
    const context = useContext(CollectModeContext);
    if (context === undefined) {
        throw new Error("useCollectMode must be used within a CollectModeProvider");
    }
    return context;
}
