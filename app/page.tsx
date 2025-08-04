"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Sun, Moon, Filter, Search, BellRing } from "lucide-react"
import { cn } from "@/lib/utils"
import { TaskSection } from "@/components/task-section"
import { EnhancedTaskDetailModal } from "@/components/task-detail-modal"
import { TaskEditModal } from "@/components/task-edit-modal"
import { EnhancedTaskForm } from "@/components/enhanced-task-form"
import { useToast } from "@/components/ui/use-toast"

type Priority = "low" | "medium" | "high" | "urgent"
type Category = "work" | "personal" | "health" | "shopping" | "learning" | "other"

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

interface Task {
  id: string
  title: string
  description?: string
  completed: boolean
  section: "today" | "upcoming" | "later"
  priority: Priority
  category: Category
  dueDate?: string
  dueTime?: string
  notes?: string
  project?: string
  subtasks?: Subtask[]
  tags?: string[]
  createdAt: Date
  completedAt?: Date
  assignedTo?: string[]
  sharedWith?: string[]
  mediaFiles?: MediaFile[]
  alarmEnabled?: boolean
  alarmTime?: string
}

const teamMembers: TeamMember[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    avatar: "/placeholder.svg?height=32&width=32",
    color: "bg-blue-500",
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    avatar: "/placeholder.svg?height=32&width=32",
    color: "bg-purple-500",
  },
  {
    id: "3",
    name: "Mike Johnson",
    email: "mike@example.com",
    avatar: "/placeholder.svg?height=32&width=32",
    color: "bg-green-500",
  },
]

const initialTasks: Task[] = [
  {
    id: "1",
    title: "Review quarterly reports",
    description: "Analyze Q3 performance metrics",
    completed: false,
    section: "today",
    priority: "high",
    category: "work",
    dueDate: "2024-01-15",
    dueTime: "14:00",
    notes: "Focus on growth projections and budget allocation",
    project: "Q3 Review",
    tags: ["urgent", "finance"],
    assignedTo: ["1", "2"],
    alarmEnabled: true,
    alarmTime: "13:30",
    subtasks: [
      { id: "1a", title: "Gather financial data", completed: true, assignedTo: "1" },
      { id: "1b", title: "Create presentation", completed: false, assignedTo: "2" },
      { id: "1c", title: "Schedule team meeting", completed: false },
    ],
    mediaFiles: [{ id: "m1", name: "Q3-Report.pdf", type: "pdf", url: "#", size: 2048000 }],
    createdAt: new Date(),
  },
  {
    id: "2",
    title: "Morning workout",
    completed: false,
    section: "today",
    priority: "medium",
    category: "health",
    dueTime: "07:00",
    tags: ["routine", "fitness"],
    alarmEnabled: true,
    alarmTime: "06:45",
    createdAt: new Date(),
  },
]

type Theme = "light" | "dark"

export default function MomentumTodo() {
  const [theme, setTheme] = useState<Theme>("dark")
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [isAddingTask, setIsAddingTask] = useState(false)
  const [completingTasks, setCompletingTasks] = useState<Set<string>>(new Set())
  const [filter, setFilter] = useState<"all" | Priority | Category>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [showFilters, setShowFilters] = useState(false)
  const [notifications, setNotifications] = useState<string[]>([])
  const { toast } = useToast()

  // New task form state
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium" as Priority,
    category: "personal" as Category,
    dueDate: "",
    dueTime: "",
    project: "",
    tags: [] as string[],
    subtasks: [] as Subtask[],
    assignedTo: [] as string[],
    mediaFiles: [] as MediaFile[],
    alarmEnabled: false,
    alarmTime: "",
  })

  const todayTasks = tasks.filter((task) => task.section === "today" && !task.completed)
  const upcomingTasks = tasks.filter((task) => task.section === "upcoming" && !task.completed)
  const laterTasks = tasks.filter((task) => task.section === "later" && !task.completed)
  const completedTasks = tasks.filter((task) => task.completed)

  // Service Worker registration and alarm scheduling
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
          .then(registration => {
            console.log('Service Worker registered with scope:', registration.scope);
            // Request notification permission upon successful registration
            if ('Notification' in window && Notification.permission !== 'granted') {
              Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                  console.log('Notification permission granted.');
                } else {
                  console.log('Notification permission denied.');
                }
              });
            }
          })
          .catch(error => {
            console.error('Service Worker registration failed:', error);
          });
      });
    }

    // Minimal in-app polling for immediate visual cues (optional, can be removed)
    const checkAlarmsInApp = () => {
      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 5);

      tasks.forEach((task) => {
        if (task.alarmEnabled && task.alarmTime && !task.completed) {
          if (task.alarmTime === currentTime && !notifications.includes(task.id)) {
            setNotifications((prev) => [...prev, task.id]);
            // Play alarm sound
            const audio = new Audio('/alarm.mp3');
            audio.play().catch(e => console.error("Error playing sound:", e));

            // Store audio object to stop it later
            const currentAudio = audio;

            // Show in-app toast notification
            toast({
              title: "Alarm: " + task.title,
              description: "Time to focus on your task!",
              duration: 9000,
              action: {
                label: "Stop Alarm",
                onClick: () => {
                  currentAudio.pause();
                  currentAudio.currentTime = 0;
                },
              },
            });
          }
        }
      });
    };

    const interval = setInterval(checkAlarmsInApp, 5000); // Check every 5 seconds for in-app cues
    return () => clearInterval(interval);
  }, [tasks]);

  const sendAlarmToServiceWorker = (task: Task) => {
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) {
      console.warn('Service Worker or its controller not active. Cannot send alarm message.');
      return;
    }

    if (task.alarmEnabled && task.dueDate && task.alarmTime) {
      navigator.serviceWorker.controller.postMessage({
        type: 'SCHEDULE_ALARM',
        payload: {
          taskId: task.id,
          title: task.title,
          alarmTime: task.alarmTime,
          dueDate: task.dueDate,
        },
      });
      console.log(`Sent SCHEDULE_ALARM message for task ${task.id} to Service Worker.`);
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"))
  }

  const completeTask = (taskId: string) => {
    setCompletingTasks((prev) => new Set(prev).add(taskId))

    setTimeout(() => {
      setTasks((prev) =>
        prev.map((task) => (task.id === taskId ? { ...task, completed: true, completedAt: new Date() } : task)),
      )
      setCompletingTasks((prev) => {
        const newSet = new Set(prev)
        newSet.delete(taskId)
        return newSet
      })
    }, 800)
  }

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId))
  }

  const addTask = () => {
    if (newTask.title.trim()) {
      const task: Task = {
        id: Date.now().toString(),
        title: newTask.title.trim(),
        description: newTask.description.trim() || undefined,
        completed: false,
        section: "today",
        priority: newTask.priority,
        category: newTask.category,
        dueDate: newTask.dueDate || undefined,
        dueTime: newTask.dueTime || undefined,
        project: newTask.project.trim() || undefined,
        tags: newTask.tags,
        subtasks: newTask.subtasks,
        assignedTo: newTask.assignedTo,
        mediaFiles: newTask.mediaFiles,
        alarmEnabled: newTask.alarmEnabled,
        alarmTime: newTask.alarmTime || undefined,
        createdAt: new Date(),
      };
      setTasks((prev) => [...prev, task]);
      if (task.alarmEnabled) {
        sendAlarmToServiceWorker(task);
      }
      resetNewTask();
      setIsAddingTask(false);
    }
  }

  const updateTask = (updatedTask: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    if (updatedTask.alarmEnabled) {
      sendAlarmToServiceWorker(updatedTask);
    }
    setEditingTask(null);
  }

  const resetNewTask = () => {
    setNewTask({
      title: "",
      description: "",
      priority: "medium",
      category: "personal",
      dueDate: "",
      dueTime: "",
      project: "",
      tags: [],
      subtasks: [],
      assignedTo: [],
      mediaFiles: [],
      alarmEnabled: false,
      alarmTime: "",
    })
  }

  const updateTaskOrder = (section: "today" | "upcoming" | "later", newOrder: Task[]) => {
    setTasks((prev) => {
      const otherTasks = prev.filter((task) => task.section !== section)
      return [...otherTasks, ...newOrder]
    })
  }

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === taskId) {
          return {
            ...task,
            subtasks: task.subtasks?.map((st) => (st.id === subtaskId ? { ...st, completed: !st.completed } : st)),
          }
        }
        return task
      }),
    )
  }

  const themeClasses = {
    light: {
      bg: "bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50",
      text: "text-slate-900",
      card: "bg-white/80 border-slate-200/50",
      cardHover: "hover:bg-white/90 hover:border-slate-300/50",
      input: "bg-white/90 border-slate-200 text-slate-900 placeholder-slate-500",
      button: "bg-slate-100 hover:bg-slate-200 text-slate-700",
      accent: "text-slate-600",
    },
    dark: {
      bg: "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900",
      text: "text-slate-100",
      card: "bg-slate-800/40 border-slate-700/30",
      cardHover: "hover:bg-slate-700/40 hover:border-slate-600/40",
      input: "bg-slate-800/90 border-slate-600/50 text-slate-100 placeholder-slate-400",
      button: "bg-slate-700 hover:bg-slate-600 text-slate-200",
      accent: "text-slate-400",
    },
  }

  const currentTheme = themeClasses[theme]

  return (
    <div className={cn("min-h-screen transition-all duration-500", currentTheme.bg, currentTheme.text)}>
      <div className="max-w-md mx-auto px-4 py-6">
        {/* Header with Logo and Theme Toggle */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center">
              <motion.img
                src="logo.png"
                alt="Momentum Logo"
                className="w-24 h-24 rounded-3xl shadow-lg mb-2"
              />
              <p className={cn("text-lg font-semibold", currentTheme.accent)}>
                {completedTasks.length} of {tasks.length} tasks completed
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <AnimatePresence>
              {notifications.length > 0 && (
                <motion.button
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="p-2 rounded-xl bg-red-500 text-white shadow-lg"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <BellRing className="w-5 h-5" />
                </motion.button>
              )}
            </AnimatePresence>

            <motion.button
              onClick={toggleTheme}
              className={cn(
                "p-3 rounded-2xl backdrop-blur-sm transition-all duration-300",
                currentTheme.card,
                currentTheme.cardHover,
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              <AnimatePresence mode="wait">
                {theme === "dark" ? (
                  <motion.div
                    key="sun"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Sun className="w-6 h-6 text-amber-500" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="moon"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Moon className="w-6 h-6 text-indigo-600" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </motion.div>

        {/* Search and Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 space-y-3"
        >
          <div className={cn("flex items-center gap-2 p-3 rounded-xl backdrop-blur-sm", currentTheme.card)}>
            <Search className="w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none"
            />
            <motion.button
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 rounded-lg hover:bg-slate-600/20 transition-colors"
              whileTap={{ scale: 0.95 }}
            >
              <Filter className="w-4 h-4" />
            </motion.button>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className={cn("p-4 rounded-xl backdrop-blur-sm space-y-3", currentTheme.card)}
              >
                <div className="flex flex-wrap gap-2">
                  {["all", "high", "medium", "low", "work", "personal", "health"].map((filterOption) => (
                    <motion.button
                      key={filterOption}
                      onClick={() => setFilter(filterOption as any)}
                      className={cn(
                        "px-3 py-1 rounded-full text-sm transition-all",
                        filter === filterOption ? "bg-blue-500 text-white" : cn(currentTheme.button),
                      )}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Progress Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={cn("p-4 rounded-xl backdrop-blur-sm mb-6", currentTheme.card)}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="font-medium">Today's Progress</span>
            <span className={cn("text-sm", currentTheme.accent)}>
              {Math.round(
                (completedTasks.filter((t) => t.section === "today").length /
                  Math.max(todayTasks.length + completedTasks.filter((t) => t.section === "today").length, 1)) *
                  100,
              )}
              %
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
            <motion.div
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{
                width: `${(completedTasks.filter((t) => t.section === "today").length / Math.max(todayTasks.length + completedTasks.filter((t) => t.section === "today").length, 1)) * 100}%`,
              }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          </div>
        </motion.div>

        {/* Task Sections */}
        <div className="space-y-8 mb-32">
          <TaskSection
            title="Today"
            tasks={todayTasks}
            completingTasks={completingTasks}
            onComplete={completeTask}
            onDelete={deleteTask}
            onTaskClick={setSelectedTask}
            onEditTask={setEditingTask}
            onReorder={(newOrder) => updateTaskOrder("today", newOrder)}
            onToggleSubtask={toggleSubtask}
            theme={theme}
            currentTheme={currentTheme}
            teamMembers={teamMembers}
          />

          <TaskSection
            title="Upcoming"
            subtitle="Next 7 days"
            tasks={upcomingTasks}
            completingTasks={completingTasks}
            onComplete={completeTask}
            onDelete={deleteTask}
            onTaskClick={setSelectedTask}
            onEditTask={setEditingTask}
            onReorder={(newOrder) => updateTaskOrder("upcoming", newOrder)}
            onToggleSubtask={toggleSubtask}
            theme={theme}
            currentTheme={currentTheme}
            teamMembers={teamMembers}
          />

          <TaskSection
            title="Later"
            tasks={laterTasks}
            completingTasks={completingTasks}
            onComplete={completeTask}
            onDelete={deleteTask}
            onTaskClick={setSelectedTask}
            onEditTask={setEditingTask}
            onReorder={(newOrder) => updateTaskOrder("later", newOrder)}
            onToggleSubtask={toggleSubtask}
            theme={theme}
            currentTheme={currentTheme}
            teamMembers={teamMembers}
          />

          {completedTasks.length > 0 && (
            <TaskSection
              title="Completed"
              tasks={completedTasks}
              completingTasks={completingTasks}
              onComplete={completeTask}
              onDelete={deleteTask}
              onTaskClick={setSelectedTask}
              onEditTask={setEditingTask}
              onReorder={() => {}}
              onToggleSubtask={toggleSubtask}
              theme={theme}
              currentTheme={currentTheme}
              teamMembers={teamMembers}
              isCompleted
            />
          )}
        </div>

        {/* Enhanced Quick Add FAB */}
        <motion.div
          className="fixed bottom-4 right-4 w-full max-w-md px-4 flex justify-end"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <AnimatePresence mode="wait">
            {!isAddingTask ? (
              <motion.button
                key="add-button"
                onClick={() => setIsAddingTask(true)}
                className={cn(
                  "w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg flex items-center justify-center transition-all duration-300",
                  "hover:shadow-xl hover:scale-110 active:scale-95",
                )}
                whileHover={{
                  scale: 1.1,
                  rotate: 90,
                  boxShadow: "0 10px 30px rgba(59, 130, 246, 0.4)",
                }}
                whileTap={{ scale: 0.9, rotate: 45 }}
                initial={{ opacity: 0, scale: 0, rotate: -180 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0, rotate: 180 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 20,
                  rotate: { duration: 0.3 },
                }}
                aria-label="Add new task"
              >
                <motion.div animate={{ rotate: isAddingTask ? 45 : 0 }} transition={{ duration: 0.2 }}>
                  <Plus className="w-6 h-6 text-white" />
                </motion.div>
              </motion.button>
            ) : (
              <EnhancedTaskForm
                task={newTask}
                setTask={setNewTask}
                onSubmit={addTask}
                onCancel={() => {
                  setIsAddingTask(false)
                  resetNewTask()
                }}
                currentTheme={currentTheme}
                teamMembers={teamMembers}
                isEditing={false}
              />
            )}
          </AnimatePresence>
        </motion.div>

        {/* Task Detail Modal */}
        <AnimatePresence>
          {selectedTask && (
            <EnhancedTaskDetailModal
              task={selectedTask}
              onClose={() => setSelectedTask(null)}
              onUpdate={(updatedTask) => {
                setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)))
                setSelectedTask(null)
              }}
              onToggleSubtask={toggleSubtask}
              currentTheme={currentTheme}
              teamMembers={teamMembers}
            />
          )}
        </AnimatePresence>

        {/* Task Edit Modal */}
        <AnimatePresence>
          {editingTask && (
            <TaskEditModal
              task={editingTask}
              onClose={() => setEditingTask(null)}
              onUpdate={updateTask}
              currentTheme={currentTheme}
              teamMembers={teamMembers}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
