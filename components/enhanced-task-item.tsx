"use client"

import { useState } from "react"
import { motion, useMotionValue, useTransform, Reorder, type PanInfo } from "framer-motion"
import {
  Briefcase,
  Home,
  Heart,
  Tag,
  Target,
  Circle,
  Clock,
  Calendar,
  CheckCircle2,
  Zap,
  Check,
  Edit3,
  Trash2,
  Settings,
  Bell,
  Users,
  Paperclip,
} from "lucide-react"
import { cn } from "@/lib/utils"

export function EnhancedTaskItem({
  task,
  isCompleting,
  onComplete,
  onDelete,
  onClick,
  onEdit,
  onToggleSubtask,
  currentTheme,
  teamMembers,
  isCompleted = false,
}: any) {
  const [showActions, setShowActions] = useState(false)
  const x = useMotionValue(0)
  const opacity = useTransform(x, [-100, 0, 100], [0.5, 1, 0.3])
  const scale = useTransform(x, [-100, 0, 100], [0.95, 1, 0.95])

  const priorityColors = {
    low: "border-l-green-500",
    medium: "border-l-yellow-500",
    high: "border-l-orange-500",
    urgent: "border-l-red-500",
  }

  const categoryIcons = {
    work: Briefcase,
    personal: Home,
    health: Heart,
    shopping: Tag,
    learning: Target,
    other: Circle,
  }

  const handleDragEnd = (event: any, info: PanInfo) => {
    const currentX = x.get()
    const velocity = info.velocity.x

    const completeThreshold = velocity > 500 ? 60 : 120
    const actionThreshold = velocity < -300 ? 30 : 60

    if (currentX > completeThreshold && !isCompleted) {
      x.set(300)
      onComplete(task.id)
    } else if (currentX < -actionThreshold) {
      setShowActions(true)
      x.set(-80)
    } else {
      x.set(0)
      setShowActions(false)
    }
  }

  const CategoryIcon = categoryIcons[task.category]
  const completedSubtasks = task.subtasks?.filter((st: any) => st.completed).length || 0
  const totalSubtasks = task.subtasks?.length || 0
  const assignedMembers = teamMembers.filter((member: any) => task.assignedTo?.includes(member.id))

  return (
    <Reorder.Item value={task} dragListener={false} className="relative">
      <motion.div
        style={{ x, opacity, scale }}
        drag="x"
        dragConstraints={{ left: -120, right: 300 }}
        dragElastic={{ left: 0.1, right: 0.3 }}
        dragMomentum={false}
        whileDrag={{
          scale: 1.05,
          rotateZ: x.get() > 0 ? 2 : -1,
          boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
        }}
        onDragEnd={handleDragEnd}
        className={cn(
          "relative backdrop-blur-sm border-l-4 rounded-xl p-4 cursor-pointer group transition-all duration-200 shadow-sm",
          currentTheme.card,
          currentTheme.cardHover,
          priorityColors[task.priority],
          isCompleting && "pointer-events-none",
          isCompleted && "opacity-60",
        )}
        whileHover={{ scale: 1.02, y: -2 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onClick(task)}
        layout
      >
        {/* Completion Animation Overlay */}
        {isCompleting && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
            className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-xl flex items-center justify-center backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
              className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full flex items-center justify-center shadow-lg"
            >
              <Check className="w-6 h-6 text-white" />
            </motion.div>
          </motion.div>
        )}

        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <CategoryIcon className="w-4 h-4 text-slate-500" />
                <h3 className={cn("font-medium leading-tight", isCompleted && "line-through opacity-60")}>
                  {task.title}
                </h3>
                {task.priority === "urgent" && (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Number.POSITIVE_INFINITY, duration: 2 }}
                  >
                    <Zap className="w-4 h-4 text-red-500" />
                  </motion.div>
                )}
                {task.alarmEnabled && <Bell className="w-4 h-4 text-orange-500" />}
              </div>

              {task.description && (
                <p className={cn("text-sm leading-relaxed", currentTheme.accent)}>{task.description}</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {task.dueTime && (
                <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Clock className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">{task.dueTime}</span>
                </div>
              )}
            </div>
          </div>

          {/* Progress and Meta */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {task.project && (
                <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs rounded-lg font-medium">
                  {task.project}
                </span>
              )}

              {totalSubtasks > 0 && (
                <div className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  <span className="text-xs font-medium">
                    {completedSubtasks}/{totalSubtasks}
                  </span>
                </div>
              )}

              {task.mediaFiles && task.mediaFiles.length > 0 && (
                <div className="flex items-center gap-1">
                  <Paperclip className="w-3 h-3 text-slate-500" />
                  <span className="text-xs">{task.mediaFiles.length}</span>
                </div>
              )}

              {assignedMembers.length > 0 && (
                <div className="flex items-center gap-1">
                  <Users className="w-3 h-3 text-slate-500" />
                  <div className="flex -space-x-1">
                    {assignedMembers.slice(0, 3).map((member: any) => (
                      <div
                        key={member.id}
                        className={cn("w-4 h-4 rounded-full border border-white", member.color)}
                        title={member.name}
                      />
                    ))}
                    {assignedMembers.length > 3 && (
                      <div className="w-4 h-4 rounded-full bg-slate-400 text-white text-xs flex items-center justify-center">
                        +{assignedMembers.length - 3}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {task.dueDate && (
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Calendar className="w-3 h-3" />
                {new Date(task.dueDate).toLocaleDateString('en-US')}
              </div>
            )}
          </div>

          {/* Subtask Progress Bar */}
          {totalSubtasks > 0 && (
            <div className="space-y-1">
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1">
                <motion.div
                  className="bg-gradient-to-r from-green-500 to-emerald-500 h-1 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Drag Feedback Indicators */}
        <motion.div
          className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2"
          style={{ opacity: useTransform(x, [0, 100], [0, 1]) }}
        >
          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
            <Check className="w-5 h-5 text-white" />
          </div>
          <span className="text-green-500 font-medium">Complete</span>
        </motion.div>

        <motion.div
          className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2"
          style={{ opacity: useTransform(x, [0, -60], [0, 1]) }}
        >
          <span className="text-blue-500 font-medium">Actions</span>
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <Settings className="w-4 h-4 text-white" />
          </div>
        </motion.div>

        {/* Swipe Actions */}
        {showActions && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2"
          >
            <motion.button
              onClick={(e) => {
                e.stopPropagation()
                onEdit(task)
                setShowActions(false)
              }}
              className="p-2 bg-blue-500 rounded-lg text-white shadow-lg"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Edit3 className="w-4 h-4" />
            </motion.button>
            <motion.button
              onClick={(e) => {
                e.stopPropagation()
                onDelete(task.id)
                setShowActions(false)
              }}
              className="p-2 bg-red-500 rounded-lg text-white shadow-lg"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Trash2 className="w-4 h-4" />
            </motion.button>
          </motion.div>
        )}
      </motion.div>
    </Reorder.Item>
  )
}
