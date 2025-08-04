"use client"

import { motion } from "framer-motion"
import {
  Flag,
  Calendar,
  Check,
  Bell,
  Users,
  Paperclip,
  FileText,
  ImageIcon,
  Briefcase,
  Home,
  Heart,
  Tag,
  Target,
  Circle,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"

export function EnhancedTaskDetailModal({ task, onClose, onUpdate, onToggleSubtask, currentTheme, teamMembers }: any) {
  const categoryIcons = {
    work: Briefcase,
    personal: Home,
    health: Heart,
    shopping: Tag,
    learning: Target,
    other: Circle,
  }

  const CategoryIcon = categoryIcons[task.category]
  const completedSubtasks = task.subtasks?.filter((st: any) => st.completed).length || 0
  const totalSubtasks = task.subtasks?.length || 0
  const assignedMembers = teamMembers.filter((member: any) => task.assignedTo?.includes(member.id))

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        className={cn(
          "w-full backdrop-blur-xl border-t rounded-t-3xl p-6 max-h-[85vh] overflow-y-auto",
          currentTheme.card,
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="w-12 h-1 bg-slate-400 rounded-full mx-auto mb-6" />

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <CategoryIcon className="w-5 h-5 text-slate-500" />
              <h2 className="text-2xl font-light">{task.title}</h2>
              {task.priority === "urgent" && <Zap className="w-5 h-5 text-red-500" />}
              {task.alarmEnabled && <Bell className="w-5 h-5 text-orange-500" />}
            </div>
            {task.description && (
              <p className={cn("text-sm leading-relaxed", currentTheme.accent)}>{task.description}</p>
            )}
          </div>
        </div>

        {/* Meta Information */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className={cn("p-3 rounded-xl", currentTheme.card)}>
            <div className="flex items-center gap-2 mb-1">
              <Flag className="w-4 h-4" />
              <span className="text-sm font-medium">Priority</span>
            </div>
            <span
              className={cn(
                "text-sm capitalize px-2 py-1 rounded-lg",
                task.priority === "urgent"
                  ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                  : task.priority === "high"
                    ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                    : task.priority === "medium"
                      ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                      : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
              )}
            >
              {task.priority}
            </span>
          </div>

          <div className={cn("p-3 rounded-xl", currentTheme.card)}>
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="w-4 h-4" />
              <span className="text-sm font-medium">Due Date</span>
            </div>
            <span className="text-sm">
              {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}
            </span>
            {task.alarmEnabled && task.alarmTime && (
              <div className="flex items-center gap-1 mt-1">
                <Bell className="w-3 h-3 text-orange-500" />
                <span className="text-xs text-orange-500">Alarm: {task.alarmTime}</span>
              </div>
            )}
          </div>
        </div>

        {/* Team Members */}
        {assignedMembers.length > 0 && (
          <div className={cn("p-4 rounded-xl mb-6", currentTheme.card)}>
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-4 h-4" />
              <h3 className="font-medium">Assigned Team</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {assignedMembers.map((member: any) => (
                <div key={member.id} className="flex items-center gap-2 p-2 bg-slate-100 dark:bg-slate-700 rounded-lg">
                  <div className={cn("w-6 h-6 rounded-full", member.color)} />
                  <span className="text-sm">{member.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Progress Section */}
        {totalSubtasks > 0 && (
          <div className={cn("p-4 rounded-xl mb-6", currentTheme.card)}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">Subtasks Progress</h3>
              <span className="text-sm text-slate-500">
                {completedSubtasks}/{totalSubtasks} completed
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 mb-3">
              <motion.div
                className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <div className="space-y-2">
              {task.subtasks?.map((subtask: any) => (
                <div key={subtask.id} className="flex items-center gap-3">
                  <motion.button
                    onClick={() => onToggleSubtask(task.id, subtask.id)}
                    className={cn(
                      "w-5 h-5 rounded border-2 flex items-center justify-center",
                      subtask.completed ? "bg-green-500 border-green-500" : "border-slate-400",
                    )}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {subtask.completed && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      >
                        <Check className="w-3 h-3 text-white" />
                      </motion.div>
                    )}
                  </motion.button>
                  <span className={cn("text-sm flex-1", subtask.completed && "line-through opacity-60")}>
                    {subtask.title}
                  </span>
                  {subtask.assignedTo && (
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-4 bg-blue-500 rounded-full" />
                      <span className="text-xs text-slate-500">
                        {teamMembers.find((m: any) => m.id === subtask.assignedTo)?.name}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Media Files */}
        {task.mediaFiles && task.mediaFiles.length > 0 && (
          <div className={cn("p-4 rounded-xl mb-6", currentTheme.card)}>
            <div className="flex items-center gap-2 mb-3">
              <Paperclip className="w-4 h-4" />
              <h3 className="font-medium">Attachments</h3>
            </div>
            <div className="space-y-2">
              {task.mediaFiles.map((file: any) => (
                <div key={file.id} className="flex items-center gap-3 p-3 bg-slate-100 dark:bg-slate-700 rounded-lg">
                  {file.type.startsWith("image/") ? (
                    <img src={file.url} alt={file.name} className="w-16 h-16 object-cover rounded-md" />
                  ) : (
                    <FileText className="w-5 h-5 text-green-500" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-slate-500">{Math.round(file.size / 1024)}KB</p>
                  </div>
                  <motion.button
                    className="p-2 bg-blue-500 text-white rounded-lg text-xs"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => window.open(file.url, '_blank')}
                  >
                    View
                  </motion.button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes Section */}
        <div className={cn("p-4 rounded-xl mb-6", currentTheme.card)}>
          <h3 className="font-medium mb-3">Notes</h3>
          <div className="min-h-[100px]">
            <p className={cn("text-sm leading-relaxed", currentTheme.accent)}>
              {task.notes || "No notes added yet..."}
            </p>
          </div>
        </div>

        {/* Tags */}
        {task.tags && task.tags.length > 0 && (
          <div className={cn("p-4 rounded-xl mb-6", currentTheme.card)}>
            <h3 className="font-medium mb-3">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {task.tags.map((tag: string, index: number) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <motion.button
            onClick={onClose}
            className="flex-1 p-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-medium"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Done
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}
