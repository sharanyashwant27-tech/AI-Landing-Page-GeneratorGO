import { useState } from 'react'
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Bars3Icon,
  ChevronDownIcon,
  Squares2X2Icon,
} from '@heroicons/react/24/outline'
import type { BuilderTheme } from '../hooks/useBuilderTheme'
import type { ReorderableSection } from '../types/landing'
import { SECTION_LABELS } from '../utils/sectionOrder'

interface SortableItemProps {
  id: ReorderableSection
  isDark: boolean
}

function SortableItem({ id, isDark }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 shadow-sm ${
        isDragging
          ? 'z-20 border-indigo-400 bg-indigo-500/15 shadow-lg shadow-indigo-500/20'
          : isDark
            ? 'border-white/10 bg-white/5'
            : 'border-slate-200 bg-white/80'
      }`}
    >
      <button
        type="button"
        className={`cursor-grab touch-none rounded-lg p-1 active:cursor-grabbing ${
          isDark
            ? 'text-slate-500 hover:bg-white/10 hover:text-slate-300'
            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
        }`}
        aria-label={`Drag ${SECTION_LABELS[id]}`}
        {...attributes}
        {...listeners}
      >
        <Bars3Icon className="h-4 w-4" />
      </button>
      <span className="text-sm font-medium">{SECTION_LABELS[id]}</span>
    </li>
  )
}

interface Props {
  order: ReorderableSection[]
  onChange: (order: ReorderableSection[]) => void
  builderTheme: BuilderTheme
  disabled?: boolean
}

export default function SectionOrderPanel({
  order,
  onChange,
  builderTheme,
  disabled = false,
}: Props) {
  const [open, setOpen] = useState(false)
  const isDark = builderTheme === 'dark'
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return

    const oldIndex = order.indexOf(active.id as ReorderableSection)
    const newIndex = order.indexOf(over.id as ReorderableSection)
    if (oldIndex === -1 || newIndex === -1) return

    onChange(arrayMove(order, oldIndex, newIndex))
  }

  return (
    <div
      className={`border-b ${
        isDark ? 'border-white/5' : 'border-slate-200/80'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={`flex w-full items-center justify-between px-4 py-2.5 text-sm transition ${
          isDark ? 'hover:bg-white/5' : 'hover:bg-indigo-50/60'
        }`}
      >
        <span className="flex items-center gap-2 font-medium">
          <Squares2X2Icon className="h-4 w-4 text-indigo-400" />
          Drag & Drop Sections
        </span>
        <ChevronDownIcon
          className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="px-4 pb-4">
          <p
            className={`mb-3 text-xs ${
              isDark ? 'text-slate-500' : 'text-slate-500'
            }`}
          >
            Drag a handle to update the JSON and live preview.
          </p>
          {disabled ? (
            <p className="rounded-xl bg-amber-500/10 px-3 py-2 text-xs text-amber-500">
              Fix JSON errors before reordering sections.
            </p>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={order}
                strategy={verticalListSortingStrategy}
              >
                <ul className="grid gap-2 sm:grid-cols-2">
                  {order.map((section) => (
                    <SortableItem
                      key={section}
                      id={section}
                      isDark={isDark}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          )}
        </div>
      )}
    </div>
  )
}
