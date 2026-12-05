import React from 'react';
import { ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import SidebarItem from './SidebarItem';
import { isItemActive } from './useSidebar';

export const SidebarParentGroup = ({
  item,
  pathname,
  collapsed = false,
  expandedGroups,
  onToggleGroup,
  onNavigate
}) => {
  const Icon = item.icon;
  const isOpen = expandedGroups.has(item.id);
  const isGroupActive =
    isItemActive(pathname, item) ||
    (item.children || []).some(
      (c) =>
        isItemActive(pathname, c) ||
        (c.children || []).some((nc) => isItemActive(pathname, nc))
    );

  return (
    <div className="space-y-0.5">
      <button
        type="button"
        aria-expanded={!collapsed && isOpen}
        onClick={() => onToggleGroup(item.id)}
        title={collapsed ? item.label : undefined}
        className={clsx(
          'w-full flex items-center rounded-lg text-[13.5px] transition-colors font-sans group h-9 cursor-pointer',
          collapsed ? 'justify-center px-2' : 'justify-between px-2.5',
          isGroupActive || (!collapsed && isOpen)
            ? 'bg-[#E9F0F0] text-[#31747d] font-semibold'
            : 'text-[#1F2937] font-medium hover:bg-[#F2F6F6] hover:text-[#31747d]'
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && (
            <Icon
              size={17}
              strokeWidth={1.75}
              className={clsx(
                'shrink-0 transition-colors',
                isGroupActive || (!collapsed && isOpen)
                  ? 'text-[#31747d]'
                  : 'text-[#6B7280] group-hover:text-[#31747d]'
              )}
            />
          )}
          {!collapsed && <span className="truncate">{item.label}</span>}
        </div>

        {!collapsed && (
          <ChevronDown
            size={14}
            className={clsx(
              'text-[#858D94] transition-transform duration-200 shrink-0',
              isOpen && 'rotate-180 text-[#31747d]'
            )}
          />
        )}
      </button>

      {!collapsed && isOpen && (
        <div className="ml-[17px] pl-3 border-l border-[#E2E6E7] py-0.5 space-y-0.5">
          {(item.children || []).map((child) => {
            if (child.type === 'nested') {
              const nestedOpen = expandedGroups.has(child.id);
              const nestedActive =
                isItemActive(pathname, child) ||
                (child.children || []).some((nc) => isItemActive(pathname, nc));
              const ChildIcon = child.icon;

              return (
                <div key={child.id} className="space-y-0.5">
                  <button
                    type="button"
                    aria-expanded={nestedOpen}
                    onClick={() => onToggleGroup(child.id)}
                    className={clsx(
                      'w-full flex items-center justify-between h-8 px-2.5 rounded-lg text-[13px] font-sans transition-colors cursor-pointer',
                      nestedActive
                        ? 'bg-[#E9F0F0] text-[#31747d] font-semibold'
                        : 'text-[#1F2937] hover:bg-[#F2F6F6] hover:text-[#31747d] font-medium'
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {ChildIcon && (
                        <ChildIcon
                          size={15}
                          strokeWidth={1.75}
                          className={nestedActive ? 'text-[#31747d]' : 'text-[#6B7280]'}
                        />
                      )}
                      <span className="truncate">{child.label}</span>
                    </span>
                    <ChevronDown
                      size={13}
                      className={clsx(
                        'text-[#858D94] transition-transform duration-200 shrink-0',
                        nestedOpen && 'rotate-180 text-[#31747d]'
                      )}
                    />
                  </button>

                  {nestedOpen && (
                    <div className="pl-2.5 space-y-0.5">
                      {(child.children || []).map((nc) => (
                        <SidebarItem
                          key={nc.id}
                          item={nc}
                          isSubItem
                          active={isItemActive(pathname, nc)}
                          onNavigate={onNavigate}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <SidebarItem
                key={child.id}
                item={child}
                isSubItem
                active={isItemActive(pathname, child)}
                onNavigate={onNavigate}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SidebarParentGroup;
