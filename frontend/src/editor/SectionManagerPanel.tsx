import { useMemo, useState } from 'react'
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
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Bars3Icon,
  ChevronDownIcon,
  DocumentDuplicateIcon,
  EyeIcon,
  EyeSlashIcon,
  MagnifyingGlassIcon,
  TrashIcon,
} from '@heroicons/react/24/outline'
import type { BuilderTheme } from '../hooks/useBuilderTheme'
import type { SectionInstance } from '../types/landing'
import {
  SECTION_TYPE_LABELS,
  deleteSectionInstance,
  duplicateSectionInstance,
  reorderSectionInstances,
  searchSectionInstances,
  toggleSectionVisibility,
} from '../utils/sectionInstances'

interface SortableRowProps {
  instance: SectionInstance
  isDark: boolean
  onToggle: () => void
  onDuplicate: () => void
  onDelete: () => void
  onFocusPreview: () => void
  canDelete: boolean
}

function SortableRow({
  instance,
  isDark,
  onToggle,
  onDuplicate,
  onDelete,
  onFocusPreview,
  canDelete,
}: SortableRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: instance.id,
  })

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: instance.visible ? 1 : 0.55,
      }}
      className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 ${
        isDragging
          ? 'z-20 border-indigo-400 bg-indigo-500/15 shadow-lg'
          : isDark
            ? 'border-white/10 bg-white/5'
            : 'border-slate-200 bg-white/80'
      }`}
    >
      <button
        type="button"
        className={`cursor-grab touch-none rounded-lg p-1 active:cursor-grabbing ${
          isDark ? 'text-slate-500 hover:bg-white/10' : 'text-slate-400 hover:bg-slate-100'
        }`}
        aria-label={`Drag ${SECTION_TYPE_LABELS[instance.type]}`}
        {...attributes}
        {...listeners}
      >
        <Bars3Icon className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={onFocusPreview}
        className="min-w-0 flex-1 text-left text-sm font-medium"
        title="Reveal in preview"
      >
        {SECTION_TYPE_LABELS[instance.type]}
        <span className={`ml-2 text-[10px] font-normal ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          {instance.id.slice(0, 8)}
        </span>
      </button>

      <button
        type="button"
        onClick={onToggle}
        className={`rounded-lg p-1.5 ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
        aria-label={instance.visible ? 'Hide section' : 'Show section'}
        title={instance.visible ? 'Hide' : 'Show'}
      >
        {instance.visible ? (
          <EyeIcon className="h-4 w-4 text-emerald-400" />
        ) : (
          <EyeSlashIcon className="h-4 w-4 text-slate-400" />
        )}
      </button>

      <button
        type="button"
        onClick={onDuplicate}
        className={`rounded-lg p-1.5 ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
        aria-label="Duplicate section"
        title="Duplicate"
      >
        <DocumentDuplicateIcon className="h-4 w-4 text-indigo-400" />
      </button>

      <button
        type="button"
        onClick={onDelete}
        disabled={!canDelete}
        className="rounded-lg p-1.5 transition hover:bg-red-500/20 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30"
        aria-label="Delete section"
        title="Delete"
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    </li>
  )
}

interface Props {
  instances: SectionInstance[]
  onChange: (instances: SectionInstance[]) => void
  onFocusSection: (id: string) => void
  builderTheme: BuilderTheme
  disabled?: boolean
  searchInputRef?: React.RefObject<HTMLInputElement | null>
  navbarVisible?: boolean
  onToggleNavbar?: () => void
}

export default function SectionManagerPanel({
  instances,
  onChange,
  onFocusSection,
  builderTheme,
  disabled = false,
  searchInputRef,
  navbarVisible = true,
  onToggleNavbar,
}: Props) {
  const [open, setOpen] = useState(true)
  const [query, setQuery] = useState('')
  const isDark = builderTheme === 'dark'

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const filtered = useMemo(
    () => searchSectionInstances(instances, query),
    [instances, query]
  )

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    onChange(reorderSectionInstances(instances, String(active.id), String(over.id)))
  }

  const canDelete = (instance: SectionInstance) => {
    const count = instances.filter((item) => item.type === instance.type).length
    if (count <= 1 && (instance.type === 'hero' || instance.type === 'footer' || instance.type === 'features')) {
      return false
    }
    return true
  }

  return (
    <div className={`border-b ${isDark ? 'border-white/5' : 'border-slate-200/80'}`}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={`flex w-full items-center justify-between px-4 py-2.5 text-sm transition ${
          isDark ? 'hover:bg-white/5' : 'hover:bg-indigo-50/60'
        }`}
      >
        <span className="flex items-center gap-2 font-medium">
          <MagnifyingGlassIcon className="h-4 w-4 text-indigo-400" />
          Sections
        </span>
        <ChevronDownIcon className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="space-y-3 px-4 pb-4">
          <label htmlFor="section-search" className="sr-only">
            Search sections
          </label>
          <input
            id="section-search"
            ref={searchInputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={disabled}
            placeholder="Search sections…"
            className="builder-input w-full"
          />

          {onToggleNavbar && (
            <div
              className={`flex items-center justify-between rounded-xl border px-3 py-2 ${
                isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-white/80'
              }`}
            >
              <span className="text-sm font-medium">Navbar</span>
              <button
                type="button"
                disabled={disabled}
                onClick={onToggleNavbar}
                className={`rounded-lg p-1.5 ${isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
                aria-label={navbarVisible ? 'Hide navbar' : 'Show navbar'}
                title={navbarVisible ? 'Hide navbar' : 'Show navbar'}
              >
                {navbarVisible ? (
                  <EyeIcon className="h-4 w-4 text-emerald-400" />
                ) : (
                  <EyeSlashIcon className="h-4 w-4 text-slate-400" />
                )}
              </button>
            </div>
          )}

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext
              items={filtered.map((item) => item.id)}
              strategy={verticalListSortingStrategy}
            >
              <ul className="space-y-2" aria-label="Section list">
                {filtered.map((instance) => (
                  <SortableRow
                    key={instance.id}
                    instance={instance}
                    isDark={isDark}
                    canDelete={!disabled && canDelete(instance)}
                    onToggle={() => {
                      if (disabled) return
                      onChange(toggleSectionVisibility(instances, instance.id))
                    }}
                    onDuplicate={() => {
                      if (disabled) return
                      onChange(duplicateSectionInstance(instances, instance.id))
                    }}
                    onDelete={() => {
                      if (disabled || !canDelete(instance)) return
                      onChange(deleteSectionInstance(instances, instance.id))
                    }}
                    onFocusPreview={() => onFocusSection(instance.id)}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>

          {filtered.length === 0 && (
            <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              No sections match your search.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
