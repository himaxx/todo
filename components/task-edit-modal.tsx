"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { X } from "lucide-react"
import { EnhancedTaskForm } from "./enhanced-task-form"
import { cn } from "@/lib/utils"

export function TaskEditModal({ task, onClose, onUpdate, currentTheme, teamMembers }: any) {
  const [editedTask, setEditedTask] = useState(task)

  const handleUpdate = () => {
    onUpdate(editedTask)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className={cn("w-full max-w-md max-h-[90vh] overflow-hidden", currentTheme.card, "rounded-2xl")}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h2 className="text-lg font-medium">Edit Task</h2>
          <motion.button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <X className="w-5 h-5" />
          </motion.button>
        </div>

        <div className="max-h-[calc(90vh-80px)] overflow-y-auto">
          <EnhancedTaskForm
            task={editedTask}
            setTask={setEditedTask}
            onSubmit={handleUpdate}
            onCancel={onClose}
            currentTheme={currentTheme}
            teamMembers={teamMembers}
            isEditing={true}
          />
        </div>
      </motion.div>
    </motion.div>
  )
}
