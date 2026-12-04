import React from 'react';
import '../styles/crm-details.css';

export const DetailsWorkspace = ({ primaryContent, sidebarContent, className = '' }) => (
  <div className={`crm-details-layout ${className}`}>
    <main className="crm-details-primary">{primaryContent}</main>
    <aside className="crm-details-sidebar">{sidebarContent}</aside>
  </div>
);

export default DetailsWorkspace;
