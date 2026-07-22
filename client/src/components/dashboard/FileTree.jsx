import React, { useState, useMemo } from 'react';
import { ChevronRight, ChevronDown, File, Folder, FolderOpen, CheckSquare, Square } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Helper to convert flat github tree into a nested structure
function buildTree(paths) {
    if (!paths || !Array.isArray(paths)) return {};
    const root = {};
    for (const item of paths) {
        if (item.type !== 'blob' && item.type !== 'tree') continue;
        const parts = item.path.split('/');
        let current = root;
        for (let i = 0; i < parts.length; i++) {
            const part = parts[i];
            if (!current[part]) {
                current[part] = {
                    name: part,
                    type: i === parts.length - 1 ? item.type : 'tree',
                    path: parts.slice(0, i + 1).join('/'),
                    children: {}
                };
            }
            current = current[part].children;
        }
    }
    return root;
}

const TreeNode = ({ node, selectedPaths, onTogglePath }) => {
    const [isOpen, setIsOpen] = useState(false);
    const hasChildren = Object.keys(node.children).length > 0;

    const isChecked = selectedPaths.includes(node.path);

    const handleCheck = (e) => {
        onTogglePath(node.path);
    };

    return (
        <div className="flex flex-col">
            <div
                className={`flex items-center gap-1.5 py-1 px-2 rounded hover:bg-white/5 cursor-pointer group ${isChecked ? 'text-cyber-orange' : 'text-gray-400'}`}
                onClick={() => hasChildren && setIsOpen(!isOpen)}
            >
                {hasChildren ? (
                    <button className="p-0.5 hover:bg-white/10 rounded transition-colors text-gray-500">
                        {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                    </button>
                ) : (
                    <span className="w-4" />
                )}

                {hasChildren ? (
                    isOpen ? <FolderOpen className="w-3.5 h-3.5 text-cyber-orange" /> : <Folder className="w-3.5 h-3.5 text-gray-400 group-hover:text-white transition-colors" />
                ) : (
                    <File className={`w-3.5 h-3.5 ${isChecked ? 'text-cyber-orange' : 'text-gray-500 group-hover:text-white transition-colors'}`} />
                )}

                <span
                    onClick={handleCheck}
                    className="flex-shrink-0 cursor-pointer"
                >
                    {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-cyber-orange" />
                    ) : (
                        <Square className="w-4 h-4 text-gray-600 group-hover:text-white transition-colors" />
                    )}
                </span>

                <span className={`text-xs font-mono truncate select-none ${isChecked ? 'text-cyber-orange' : 'group-hover:text-white transition-colors'}`}>
                    {node.name}
                </span>
                <span className="text-[9px] font-mono text-gray-600 ml-auto">
                    {node.type === 'tree' ? '6c' : '2c'}
                </span>
            </div>

            <AnimatePresence>
                {hasChildren && isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="pl-4 border-l border-white/10 ml-2 overflow-hidden"
                    >
                        {Object.values(node.children).sort((a, b) => {
                            if (a.type === 'tree' && b.type !== 'tree') return -1;
                            if (a.type !== 'tree' && b.type === 'tree') return 1;
                            return a.name.localeCompare(b.name);
                        }).map(child => (
                            <TreeNode
                                key={child.path}
                                node={child}
                                selectedPaths={selectedPaths}
                                onTogglePath={onTogglePath}
                            />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const FileTree = ({ flatTree, selectedPaths, onTogglePath, onClear }) => {
    const treeMap = useMemo(() => buildTree(flatTree), [flatTree]);

    const totalCost = useMemo(() => {
        return selectedPaths.reduce((acc, path) => {
            // This is a bit inefficient for large trees but fine for normal repos
            // We find the node to get its type
            const findNodeRecursive = (nodes, targetPath) => {
                for (const n of nodes) {
                    if (n.path === targetPath) return n;
                    if (n.children) {
                        const found = findNodeRecursive(Object.values(n.children), targetPath);
                        if (found) return found;
                    }
                }
                return null;
            };
            const node = findNodeRecursive(Object.values(treeMap), path);
            return acc + (node?.type === 'tree' ? 6 : 2);
        }, 0);
    }, [selectedPaths, treeMap]);

    return (
        <div className="bg-black/30 border border-white/5 rounded-lg p-3 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/5 sticky top-0 bg-black/80 backdrop-blur-sm z-10 px-1">
                <div className="flex flex-col">
                    <span className="text-[10px] font-mono text-gray-400 uppercase">Target Scope Selector</span>
                    {totalCost > 0 && (
                        <span className="text-[10px] font-mono text-cyber-orange flex items-center gap-1">
                            ESTIMATED COST: {totalCost} CREDITS
                        </span>
                    )}
                </div>
                <button
                    onClick={onClear}
                    className={`text-[10px] font-bold px-2 py-1 rounded transition-colors ${selectedPaths.length === 0 ? 'bg-cyber-orange text-black' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                >
                    Full Repo Scan
                </button>
            </div>
            <div className="space-y-1">
                {Object.values(treeMap).sort((a, b) => {
                    if (a.type === 'tree' && b.type !== 'tree') return -1;
                    if (a.type !== 'tree' && b.type === 'tree') return 1;
                    return a.name.localeCompare(b.name);
                }).map(node => (
                    <TreeNode
                        key={node.path}
                        node={node}
                        selectedPaths={selectedPaths}
                        onTogglePath={onTogglePath}
                    />
                ))}
            </div>
        </div>
    );
};

export default FileTree;
