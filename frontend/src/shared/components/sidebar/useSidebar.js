import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

export function isItemActive(pathname, item) {
  if (!item) return false;
  if (item.to && (pathname === item.to || pathname.startsWith(`${item.to}/`))) return true;
  if (item.matchPrefix && pathname.startsWith(item.matchPrefix)) return true;
  if (Array.isArray(item.matchPrefixes)) {
    return item.matchPrefixes.some((p) => pathname.startsWith(p));
  }
  return false;
}

export function useSidebar(sections = []) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeGroupIds = useMemo(() => {
    const ids = new Set();
    for (const section of sections) {
      for (const item of section.items || []) {
        if (item.type === 'group') {
          const selfMatch = isItemActive(location.pathname, item);
          const childMatch = (item.children || []).some(
            (c) =>
              isItemActive(location.pathname, c) ||
              (c.children || []).some((nc) => isItemActive(location.pathname, nc))
          );
          if (selfMatch || childMatch) {
            ids.add(item.id);
            for (const c of item.children || []) {
              if (c.type === 'nested' && (isItemActive(location.pathname, c) || (c.children || []).some((nc) => isItemActive(location.pathname, nc)))) {
                ids.add(c.id);
              }
            }
          }
        }
      }
    }
    return ids;
  }, [sections, location.pathname]);

  const [expandedGroups, setExpandedGroups] = useState(() => new Set(activeGroupIds));

  useEffect(() => {
    if (activeGroupIds.size === 0) return;
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      let changed = false;
      activeGroupIds.forEach((id) => {
        if (!next.has(id)) {
          next.add(id);
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [activeGroupIds]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [mobileOpen]);

  const toggleGroup = useCallback(
    (id) => {
      if (collapsed) {
        setCollapsed(false);
        setExpandedGroups((prev) => new Set(prev).add(id));
        return;
      }
      setExpandedGroups((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [collapsed]
  );

  return {
    pathname: location.pathname,
    collapsed,
    setCollapsed,
    mobileOpen,
    setMobileOpen,
    expandedGroups,
    toggleGroup
  };
}

export default useSidebar;
