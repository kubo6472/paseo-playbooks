import { useTranslation, useWorkspace, useWorkspaces, type PluginSidebarViewProps, type WorkspaceRef } from "@getpaseo/plugin/client";
import { useEffect, useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { messages } from "./i18n";
import { useOverview, type OverviewStore } from "./overview-store";
import { playbookWorkspaceSections, workspaceSections, type WorkspaceSection } from "./playbook-sidebar-state";

function WorkspaceRow({ reference, view, section, label }: {
  reference: WorkspaceRef;
  view: PluginSidebarViewProps;
  section: WorkspaceSection;
  label: string;
}) {
  const workspace = useWorkspace(reference);
  if (!workspace) return null;
  const { colors } = view.theme;
  const selected = view.active.workspace?.key === reference.key;
  const title = workspace.title || workspace.name;
  const statusColor = {
    needs_input: colors.statusWarning,
    failed: colors.statusDanger,
    running: colors.accent,
    attention: colors.statusWarning,
    done: colors.statusSuccess,
  }[section];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${title}, ${label}`}
      onPress={() => view.navigation.openWorkspace(reference)}
      style={({ pressed }) => ({
        flexDirection: "row", alignItems: "center", gap: 8, minHeight: 36,
        paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6,
        backgroundColor: selected || pressed ? colors.surface2 : "transparent",
      })}
    >
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: statusColor }} />
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ color: colors.foreground, fontSize: 13 }}>{title}</Text>
        <Text numberOfLines={1} style={{ color: colors.foregroundMuted, fontSize: 11 }}>{workspace.projectDisplayName}</Text>
      </View>
    </Pressable>
  );
}

export function PlaybookSidebar({ store, ...view }: PluginSidebarViewProps & { store: OverviewStore }) {
  const { t } = useTranslation(messages);
  const { runs, error } = useOverview(store);
  useEffect(() => store.watchRuns(), [store]);
  const sections = useMemo(() => playbookWorkspaceSections(runs ?? []), [runs]);
  const groups = useWorkspaces({
    where: (workspace) => !workspace.background && !workspace.archivingAt,
    groupBy: (workspace) => sections.get(workspace.id) ?? workspace.indicator,
    orderBy: (a, b) => Number(Boolean(b.pinnedAt)) - Number(Boolean(a.pinnedAt)) ||
      (b.lastPromptAt ?? b.createdAt ?? "").localeCompare(a.lastPromptAt ?? a.createdAt ?? "") ||
      (a.title || a.name).localeCompare(b.title || b.name),
  });
  const heading = { color: view.theme.colors.foregroundMuted, fontSize: 12, fontWeight: "600" as const, paddingHorizontal: 10 };

  return (
    <ScrollView contentContainerStyle={{ padding: 6, gap: 8 }}>
      {error || !runs ? (
        <Text accessibilityLiveRegion="polite" style={heading}>{error ? t("workspaceSidebar.loadFailed") : t("common.loading")}</Text>
      ) : null}
      {workspaceSections.map((section) => {
        const group = groups.find(({ key }) => key === section);
        if (!group?.items.length) return null;
        const label = t(`workspaceSidebar.${section}`);
        return (
          <View key={section}>
            <Text accessibilityRole="header" style={heading}>{label}</Text>
            {group.items.map((reference) => <WorkspaceRow key={reference.key} reference={reference} view={view} section={section} label={label} />)}
          </View>
        );
      })}
    </ScrollView>
  );
}
