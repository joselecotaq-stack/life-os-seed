import React from 'react'
import { motion } from 'framer-motion'

function Tabs({ tabs, activeTab, onTabChange }) {
    return (
        <div className="border-b border-border-primary mb-6">
            <div className="flex gap-1 overflow-x-auto">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => onTabChange(tab.id)}
                        className={`
              relative px-6 py-3 font-medium text-sm transition-colors whitespace-nowrap
              ${activeTab === tab.id
                                ? 'text-primary'
                                : 'text-text-secondary hover:text-text-primary'
                            }
            `}
                    >
                        {tab.icon && <span className="mr-2">{tab.icon}</span>}
                        {tab.label}

                        {activeTab === tab.id && (
                            <motion.div
                                layoutId="activeTab"
                                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                                initial={false}
                                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                            />
                        )}
                    </button>
                ))}
            </div>
        </div>
    )
}

export default Tabs
