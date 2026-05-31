import { Ionicons } from '@expo/vector-icons';
import { usePathname } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import type { SysMenu } from '@/models/system';
import { getMenuAppRoute, getMenuIconName } from '@/utils/app-routes';

interface PrivateMenuTreeProps {
  menus: SysMenu[];
  colors: typeof Colors.light;
  onNavigate: (route: string) => void;
}

function hasChildren(menu?: SysMenu | null) {
  return !!menu?.InverseParent?.length;
}

function matchesPath(route: string | null, pathname: string) {
  if (!route) return false;
  return pathname === route || pathname.startsWith(`${route}/`);
}

function findExpandedIds(items: SysMenu[], pathname: string, parents: string[] = []): string[] {
  for (const item of items) {
    const route = getMenuAppRoute(item);
    const nextParents = hasChildren(item) ? [...parents, item.Id] : parents;

    if (hasChildren(item) && item.InverseParent) {
      const childExpanded = findExpandedIds(item.InverseParent, pathname, nextParents);
      if (childExpanded.length) return childExpanded;
    }

    if (matchesPath(route, pathname)) {
      return parents;
    }
  }

  return [];
}

export function PrivateMenuTree({ menus, colors: C, onNavigate }: PrivateMenuTreeProps) {
  const pathname = usePathname();
  const rootMenus = useMemo(
    () => menus.filter((item) => !!getMenuAppRoute(item) || hasChildren(item)),
    [menus]
  );
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  useEffect(() => {
    const activeIds = findExpandedIds(rootMenus, pathname);
    if (!activeIds.length) return;

    setExpandedIds((prev) => Array.from(new Set([...prev, ...activeIds])));
  }, [pathname, rootMenus]);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const renderMenu = (items: SysMenu[], level = 0): React.ReactNode =>
    items
      .filter((item) => !!getMenuAppRoute(item) || hasChildren(item))
      .map((item) => {
        const route = getMenuAppRoute(item);
        const children = item.InverseParent ?? [];
        const isParent = children.length > 0;
        const isExpanded = isParent && expandedIds.includes(item.Id);
        const isActive = matchesPath(route, pathname);

        return (
          <View key={item.Id} style={level > 0 ? { marginTop: 8 } : undefined}>
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => {
                if (isParent) {
                  toggleExpanded(item.Id);
                  return;
                }

                if (route) {
                  onNavigate(route);
                }
              }}
              style={[
                styles.menuItem,
                {
                  borderBottomColor: C.border,
                  backgroundColor: isActive ? C.primary + '12' : 'transparent',
                  paddingLeft: Spacing.md + level * 18,
                },
              ]}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: isActive ? C.primary + '22' : C.primary + '18' },
                ]}
              >
                <Ionicons
                  name={getMenuIconName(item) as keyof typeof Ionicons.glyphMap}
                  size={16}
                  color={isActive ? C.primary : C.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.menuTitle, { color: C.text }]} numberOfLines={1}>
                  {item.Name || item.Route || 'Menu'}
                </Text>
                {item.Description ? (
                  <Text style={[styles.menuDesc, { color: C.textMuted }]} numberOfLines={1}>
                    {item.Description}
                  </Text>
                ) : null}
              </View>
              {isParent ? (
                <Ionicons
                  name={isExpanded ? 'chevron-down' : 'chevron-forward'}
                  size={16}
                  color={C.textMuted}
                />
              ) : (
                <Ionicons name="chevron-forward" size={16} color={C.textMuted} />
              )}
            </TouchableOpacity>

            {isParent && isExpanded ? (
              <View style={styles.subMenu}>{renderMenu(children, level + 1)}</View>
            ) : null}
          </View>
        );
      });

  return <View style={styles.wrap}>{renderMenu(rootMenus)}</View>;
}

const styles = StyleSheet.create({
  wrap: {
    gap: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderRadius: Radius.md,
  },
  menuIconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTitle: {
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  menuDesc: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  subMenu: {
    marginTop: 4,
    gap: 2,
  },
});
