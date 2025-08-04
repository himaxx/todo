"use client"

import { motion, AnimatePresence, Reorder } from "framer-motion"
import { EnhancedTaskItem } from "./enhanced-task-item"
import { cn } from "@/lib/utils"

interface TaskSectionProps {
  title: string
  subtitle?: string
  tasks: any[]
  completingTasks: Set<string>
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  onTaskClick: (task: any) => void
  onEditTask: (task: any) => void
  onReorder: (tasks: any[]) => void
  onToggleSubtask: (taskId: string, subtaskId: string) => void
  theme: "light" | "dark"
  currentTheme: any
  teamMembers: any[]
  isCompleted?: boolean
}

export function TaskSection({
  title,
  subtitle,
  tasks,
  completingTasks,
  onComplete,
  onDelete,
  onTaskClick,
  onEditTask,
  onReorder,
  onToggleSubtask,
  currentTheme,
  teamMembers,
  isCompleted = false,
}: TaskSectionProps) {
  if (tasks.length === 0) return null

  return (
    <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-3">
          <h2 className="text-xl font-medium">{title}</h2>
          {subtitle && <span className={cn("text-sm", currentTheme.accent)}>{subtitle}</span>}
          <span
            className={cn(
              "px-2 py-1 rounded-full text-xs font-medium",
              isCompleted
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
            )}
          >
            {tasks.length}
          </span>
        </div>
      </div>

      <Reorder.Group axis="y" values={tasks} onReorder={onReorder} className="space-y-3">
        <AnimatePresence>
          {tasks.map((task) => (
            <EnhancedTaskItem
              key={task.id}
              task={task}
              isCompleting={completingTasks.has(task.id)}
              onComplete={onComplete}
              onDelete={onDelete}
              onClick={onTaskClick}
              onEdit={onEditTask}
              onToggleSubtask={onToggleSubtask}
              currentTheme={currentTheme}
              teamMembers={teamMembers}
              isCompleted={isCompleted}
            />
          ))}
        </AnimatePresence>
      </Reorder.Group>
    </motion.section>
  )
}
