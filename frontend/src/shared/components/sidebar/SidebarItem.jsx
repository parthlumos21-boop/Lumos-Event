import React from 'react';
import { NavLink } from 'react-router-dom';
import clsx from 'clsx';

export const SidebarItem = ({
  item,
  collapsed = false,
  isSubItem = false,
  active = false,
  onNavigate,
  onAction
}) => {
  const Icon = item.icon;

  if (item.type === 'action') {
    return (
      <button
        type="button"
        onClick={() => {
          onAction?.(item.actionKey);
          onNavigate?.();
        }}
        title={collapsed ? item.label : undefined}
        className={clsx(
          'w-full flex items-center rounded-lg text-[13.5px] transition-colors font-sans group cursor-pointer',
          collapsed ? 'justify-center h-9 px-2' : 'gap-2.5 h-9 px-2.5',
          'text-[#31747d] font-medium hover:bg-[#E9F0F0]/70'
        )}
      >
        {Icon && <Icon size={17} strokeWidth={1.75} className="shrink-0 text-[#31747d]" />}
        {!collapsed && <span className="truncate">{item.label}</span>}
      </button>
    );
  }

  return (
    <NavLink
      to={item.to}
      onClick={() => onNavigate?.()}
      title={collapsed ? item.label : undefined}
      aria-current={active ? 'page' : undefined}
      className={clsx(
        'flex items-center rounded-lg transition-colors font-sans group',
        isSubItem
          ? 'h-8 px-2.5 text-[13px] gap-2.5'
          : collapsed
            ? 'justify-center h-9 px-2 text-[13.5px]'
            : 'h-9 px-2.5 text-[13.5px] gap-2.5',
        active
          ? 'bg-[#31747d] text-white font-semibold shadow-2xs'
          : 'text-[#1F2937] font-medium hover:bg-[#F2F6F6] hover:text-[#31747d]'
      )}
    >
      {Icon && (
        <Icon
          size={isSubItem ? 15 : 17}
          strokeWidth={1.75}
          className={clsx(
            'shrink-0 transition-colors',
            active ? 'text-white' : 'text-[#6B7280] group-hover:text-[#31747d]'
          )}
        />
      )}
      {!collapsed && <span className="truncate">{item.label}</span>}
    </NavLink>
  );
};

export default SidebarItem;
