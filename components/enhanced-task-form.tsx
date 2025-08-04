"use client"

import type React from "react"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Plus,
  Check,
  X,
  Flag,
  Settings,
  CheckCircle2,
  Users,
  Bell,
  Upload,
  Paperclip,
  Briefcase,
  Home,
  Heart,
  Tag,
  Target,
  Circle,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Subtask {
  id: string
  title: string
  completed: boolean
  assignedTo?: string
}

interface MediaFile {
  id: string
  name: string
  type: string
  url: string
  size: number
}

interface TeamMember {
  id: string
  name: string
  email: string
  avatar: string
  color: string
}

type Priority = "low" | "medium" | "high" | "urgent"
type Category = "work" | "personal" | "health" | "shopping" | "learning" | "other"

interface EnhancedTaskFormProps {
  task: any
  setTask: (task: any) => void
  onSubmit: () => void
  onCancel: () => void
  currentTheme: any
  teamMembers: TeamMember[]
  isEditing: boolean
}

export function EnhancedTaskForm({
  task,
  setTask,
  onSubmit,
  onCancel,
  currentTheme,
  teamMembers,
  isEditing,
}: EnhancedTaskFormProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [showSubtasks, setShowSubtasks] = useState(false)
  const [showCollaboration, setShowCollaboration] = useState(false)
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("")

  const categoryIcons = {
    work: Briefcase,
    personal: Home,
    health: Heart,
    shopping: Tag,
    learning: Target,
    other: Circle,
  }

  const priorityColors = {
    low: "text-green-500",
    medium: "text-yellow-500",
    high: "text-orange-500",
    urgent: "text-red-500",
  }

  const addSubtask = () => {
    if (newSubtaskTitle.trim()) {
      const newSubtask: Subtask = {
        id: Date.now().toString(),
        title: newSubtaskTitle.trim(),
        completed: false,
      }
      setTask({ ...task, subtasks: [...(task.subtasks || []), newSubtask] })
      setNewSubtaskTitle("")
    }
  }

  const removeSubtask = (subtaskId: string) => {
    setTask({
      ...task,
      subtasks: task.subtasks?.filter((st: Subtask) => st.id !== subtaskId) || [],
    })
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      const newFiles: MediaFile[] = Array.from(files).map((file) => ({
        id: Date.now().toString() + Math.random(),
        name: file.name,
        type: file.type,
        url: URL.createObjectURL(file),
        size: file.size,
      }))
      setTask({ ...task, mediaFiles: [...(task.mediaFiles || []), ...newFiles] })
    }
  }

  return (
    <motion.div
      key="add-form"
      className={cn(
        "w-full backdrop-blur-xl border rounded-2xl p-4 space-y-4 shadow-2xl max-h-[80vh] overflow-y-auto",
        currentTheme.card,
      )}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
    >
      {/* Title Input */}
      <div>
        <input
          type="text"
          value={task.title}
          onChange={(e) => setTask({ ...task, title: e.target.value })}
          placeholder="What needs to be done?"
          className={cn("w-full p-3 rounded-xl border outline-none text-lg font-medium", currentTheme.input)}
          autoFocus
        />
      </div>

      {/* Description */}
      <div>
        <textarea
          value={task.description}
          onChange={(e) => setTask({ ...task, description: e.target.value })}
          placeholder="Add description..."
          className={cn("w-full p-3 rounded-xl border outline-none resize-none", currentTheme.input)}
          rows={2}
        />
      </div>

      {/* Quick Options */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Priority */}
        <div className="flex items-center gap-1">
          {(["low", "medium", "high", "urgent"] as Priority[]).map((priority) => (
            <motion.button
              key={priority}
              onClick={() => setTask({ ...task, priority })}
              className={cn(
                "p-2 rounded-lg transition-all",
                task.priority === priority ? "bg-blue-500 text-white" : currentTheme.button,
                priorityColors[priority],
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Flag className="w-4 h-4" />
            </motion.button>
          ))}
        </div>

        {/* Category */}
        <div className="flex items-center gap-1">
          {(Object.keys(categoryIcons) as Category[]).map((category) => {
            const Icon = categoryIcons[category]
            return (
              <motion.button
                key={category}
                onClick={() => setTask({ ...task, category })}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  task.category === category ? "bg-purple-500 text-white" : currentTheme.button,
                )}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Icon className="w-4 h-4" />
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Feature Toggles */}
      <div className="flex gap-2">
        <motion.button
          onClick={() => setShowSubtasks(!showSubtasks)}
          className={cn(
            "flex-1 p-2 rounded-lg flex items-center justify-center gap-2 transition-all text-sm",
            showSubtasks ? "bg-green-500 text-white" : currentTheme.button,
          )}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <CheckCircle2 className="w-4 h-4" />
          Subtasks
        </motion.button>

        <motion.button
          onClick={() => setShowCollaboration(!showCollaboration)}
          className={cn(
            "flex-1 p-2 rounded-lg flex items-center justify-center gap-2 transition-all text-sm",
            showCollaboration ? "bg-blue-500 text-white" : currentTheme.button,
          )}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Users className="w-4 h-4" />
          Team
        </motion.button>

        <motion.button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={cn(
            "flex-1 p-2 rounded-lg flex items-center justify-center gap-2 transition-all text-sm",
            showAdvanced ? "bg-purple-500 text-white" : currentTheme.button,
          )}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Settings className="w-4 h-4" />
          More
        </motion.button>
      </div>

      {/* Subtasks Section */}
      <AnimatePresence>
        {showSubtasks && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                placeholder="Add subtask..."
                className={cn("flex-1 p-2 rounded-lg border text-sm", currentTheme.input)}
                onKeyDown={(e) => e.key === "Enter" && addSubtask()}
              />
              <motion.button
                onClick={addSubtask}
                className="p-2 bg-green-500 text-white rounded-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Plus className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="space-y-2 max-h-32 overflow-y-auto">
              {task.subtasks?.map((subtask: Subtask) => (
                <div key={subtask.id} className="flex items-center gap-2 p-2 bg-slate-100 dark:bg-slate-700 rounded-lg">
                  <span className="flex-1 text-sm">{subtask.title}</span>
                  <motion.button
                    onClick={() => removeSubtask(subtask.id)}
                    className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X className="w-3 h-3" />
                  </motion.button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collaboration Section */}
      <AnimatePresence>
        {showCollaboration && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            <div className="flex flex-wrap gap-2">
              {teamMembers.map((member: TeamMember) => (
                <motion.button
                  key={member.id}
                  onClick={() => {
                    const isAssigned = task.assignedTo?.includes(member.id)
                    setTask({
                      ...task,
                      assignedTo: isAssigned
                        ? task.assignedTo?.filter((id: string) => id !== member.id)
                        : [...(task.assignedTo || []), member.id],
                    })
                  }}
                  className={cn(
                    "flex items-center gap-2 p-2 rounded-lg text-sm transition-all",
                    task.assignedTo?.includes(member.id) ? "bg-blue-500 text-white" : currentTheme.button,
                  )}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className={cn("w-6 h-6 rounded-full", member.color)} />
                  {member.name}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Advanced Options */}
      <AnimatePresence>
        {showAdvanced && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={task.dueDate}
                onChange={(e) => setTask({ ...task, dueDate: e.target.value })}
                className={cn("p-2 rounded-lg border text-sm", currentTheme.input)}
              />
              <input
                type="time"
                value={task.dueTime}
                onChange={(e) => setTask({ ...task, dueTime: e.target.value })}
                className={cn("p-2 rounded-lg border text-sm", currentTheme.input)}
              />
            </div>

            {/* Alarm Settings */}
            <div className="flex items-center gap-3">
              <motion.button
                onClick={() => setTask({ ...task, alarmEnabled: !task.alarmEnabled })}
                className={cn(
                  "flex items-center gap-2 p-2 rounded-lg text-sm transition-all",
                  task.alarmEnabled ? "bg-orange-500 text-white" : currentTheme.button,
                )}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Bell className="w-4 h-4" />
                Alarm
              </motion.button>
              {task.alarmEnabled && (
                <input
                  type="time"
                  value={task.alarmTime}
                  onChange={(e) => setTask({ ...task, alarmTime: e.target.value })}
                  className={cn("p-2 rounded-lg border text-sm", currentTheme.input)}
                />
              )}
            </div>

            <input
              type="text"
              value={task.project}
              onChange={(e) => setTask({ ...task, project: e.target.value })}
              placeholder="Project name..."
              className={cn("w-full p-2 rounded-lg border text-sm", currentTheme.input)}
            />

            {/* Media Upload */}
            <div>
              <label
                className={cn(
                  "flex items-center gap-2 p-2 rounded-lg border-2 border-dashed cursor-pointer transition-all",
                  currentTheme.button,
                )}
              >
                <Upload className="w-4 h-4" />
                <span className="text-sm">Upload files</span>
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                  accept="image/*,application/pdf,.doc,.docx"
                />
              </label>

              {task.mediaFiles && task.mediaFiles.length > 0 && (
                <div className="mt-2 space-y-1">
                  {task.mediaFiles.map((file: MediaFile) => (
                    <div
                      key={file.id}
                      className="flex items-center gap-2 p-2 bg-slate-100 dark:bg-slate-700 rounded text-sm"
                    >
                      <Paperclip className="w-3 h-3" />
                      <span className="flex-1 truncate">{file.name}</span>
                      <span className="text-xs text-slate-500">{Math.round(file.size / 1024)}KB</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 pt-2">
        <motion.button
          onClick={onSubmit}
          disabled={!task.title.trim()}
          className="flex-1 p-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="flex items-center justify-center gap-2">
            <Check className="w-5 h-5" />
            {isEditing ? "Update Task" : "Create Task"}
          </div>
        </motion.button>
        <motion.button
          onClick={onCancel}
          className={cn("p-3 rounded-xl", currentTheme.button)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <X className="w-5 h-5" />
        </motion.button>
      </div>
    </motion.div>
  )
}
