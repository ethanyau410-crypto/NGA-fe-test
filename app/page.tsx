"use client";

import React, { useEffect, useState } from 'react';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    horizontalListSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
    MapIcon,
    MusicalNoteIcon,
    ChatBubbleBottomCenterIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';

// --- 类型定义 ---
interface PanelItem {
    id: string;
    label: string;
    icon: React.ElementType;
    isOpen: boolean;
}

// --- 可拖拽面板组件 ---
const SortablePanel = ({
    panel,
    onClose
}: {
    panel: PanelItem;
    onClose: (id: string) => void
}) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: panel.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 50 : 'auto',
        opacity: isDragging ? 0.8 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="flex-shrink-0 w-80 h-full border-r border-gray-200 bg-white flex flex-col group"
        >
            {/* Header - 拖拽手柄 */}
            <div
                {...attributes}
                {...listeners}
                className="h-10 border-b border-gray-100 flex items-center justify-between px-4 bg-gray-50 cursor-grab active:cursor-grabbing hover:bg-gray-100 transition-colors"
            >
                <span className="text-sm font-medium text-gray-600 uppercase tracking-wider">
                    {panel.label}
                </span>
                <button
                    onPointerDown={(e) => e.stopPropagation()} // 防止触发拖拽
                    onClick={() => onClose(panel.id)}
                    className="p-1 hover:bg-gray-200 rounded-full transition-colors"
                >
                    <XMarkIcon className="w-4 h-4 text-gray-500" />
                </button>
            </div>

            {/* Body */}
            <div className="flex-1 bg-white p-4">
                {/* <div className="w-full h-full border-2 border-dashed border-gray-100 rounded-lg flex items-center justify-center text-gray-300">
                    {panel.label} Content
                </div> */}
            </div>
        </div>
    );
};

// --- 主页面组件 ---
export default function DashboardLayout() {
    const [mounted, setMounted] = useState(false);
    const [panels, setPanels] = useState<PanelItem[]>([
        { id: 'map', label: 'Map', icon: MapIcon, isOpen: true },
        { id: 'music', label: 'Music', icon: MusicalNoteIcon, isOpen: true },
        { id: 'chat', label: 'Chat', icon: ChatBubbleBottomCenterIcon, isOpen: true },
    ]);

    useEffect(() => {
        setMounted(true);
    }, []);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 8 }, // 避免点击时误触发拖拽
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const togglePanel = (id: string) => {
        setPanels((prev) =>
            prev.map((p) => (p.id === id ? { ...p, isOpen: !p.isOpen } : p))
        );
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            setPanels((items) => {
                const oldIndex = items.findIndex((i) => i.id === active.id);
                const newIndex = items.findIndex((i) => i.id === over.id);
                return arrayMove(items, oldIndex, newIndex);
            });
        }
    };

    const activePanels = panels.filter((p) => p.isOpen);

    return (
        <div className="flex h-screen w-full bg-gray-50 overflow-hidden">
            {/* 1. 左侧固定侧边栏 */}
            <aside className="w-20 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col items-center py-6 gap-6 z-20 shadow-sm">
                {panels.map((panel) => {
                    const Icon = panel.icon;
                    return (
                        <button
                            key={panel.id}
                            onClick={() => togglePanel(panel.id)}
                            className={`flex flex-col items-center gap-1 transition-all duration-300 ${panel.isOpen
                                ? 'text-gray-700 opacity-100'
                                : 'text-gray-400 opacity-45 grayscale'
                                }`}
                        >
                            <div className={`p-2 rounded-xl transition-colors ${panel.isOpen ? '' : ''}`}>
                                <Icon className="w-6 h-6" />
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-tighter">
                                {panel.label}
                            </span>
                        </button>
                    );
                })}
            </aside>

            {/* 2. 右侧面板容器 */}
            <main className="flex-1 overflow-x-auto flex flex-nowrap scroll-smooth">
                {mounted ? (
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <SortableContext
                            items={activePanels.map((p) => p.id)}
                            strategy={horizontalListSortingStrategy}
                            children={activePanels.map((panel) => (
                                React.createElement(SortablePanel, {
                                    key: panel.id,
                                    panel,
                                    onClose: togglePanel,
                                })
                            ))}
                        />
                    </DndContext>
                ) : (
                    <div className="flex-1" />
                )}

                {/* 如果没有面板打开的占位提示 */}
                {activePanels.length === 0 && (
                    <div className="flex-1 flex items-center justify-center text-gray-400 italic">
                        Click an icon on the left to open a panel
                    </div>
                )}
            </main>
        </div>
    );
}