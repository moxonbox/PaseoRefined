function(g,r,i,a,m,e,d){
const React = r(d[0]);
const { View } = r(d[1]);
const { Text } = r(d[2]);
const { PressHighlight } = r(d[3]);
const jsx = r(d[4]);

function workspaceAgents(agents, workspace) {
  return agents.filter(agent => agent.serverId === workspace.serverId
    && agent.workspaceId === workspace.workspaceId && !agent.archivedAt && !agent.background);
}


e.SidebarAgents = props=>jsx.jsx(r(d[14]).WorkspaceTabs,props);
e.workspaceAgents = workspaceAgents;

}
