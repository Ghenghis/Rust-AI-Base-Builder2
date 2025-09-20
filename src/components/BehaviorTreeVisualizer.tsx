/**
 * Behavior Tree Debugging Visualization Component
 * Real-time visualization of GOBT execution with D3.js
 */

import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface BehaviorTreeNode {
  name: string;
  type: 'action' | 'condition' | 'composite' | 'decorator';
  status: 'ready' | 'running' | 'success' | 'failure';
  children?: BehaviorTreeNode[];
  executionTime?: number;
  utilityScore?: number;
}

interface BehaviorTreeVisualizerProps {
  treeData: BehaviorTreeNode;
  width?: number;
  height?: number;
  onNodeClick?: (node: BehaviorTreeNode) => void;
}

export const BehaviorTreeVisualizer: React.FC<BehaviorTreeVisualizerProps> = ({
  treeData,
  width = 800,
  height = 600,
  onNodeClick
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedNode, setSelectedNode] = useState<BehaviorTreeNode | null>(null);

  const renderTree = () => {
    if (!svgRef.current || !treeData) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 20, right: 90, bottom: 30, left: 90 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Create tree layout
    const tree = d3.tree<BehaviorTreeNode>()
      .size([innerHeight, innerWidth]);

    const root = d3.hierarchy(treeData);
    const treeData2 = tree(root);

    renderLinks(g, treeData2);
    renderNodes(g, treeData2);
  };

  const renderLinks = (g: any, treeData2: any) => {
    g.selectAll('.link')
      .data(treeData2.descendants().slice(1))
      .enter().append('path')
      .attr('class', 'link')
      .attr('d', (d: any) => {
        return `M${d.y},${d.x}C${(d.y + d.parent.y) / 2},${d.x} ${(d.y + d.parent.y) / 2},${d.parent.x} ${d.parent.y},${d.parent.x}`;
      })
      .style('fill', 'none')
      .style('stroke', '#ccc')
      .style('stroke-width', '2px');
  };

  const renderNodes = (g: any, treeData2: any) => {
    const node = g.selectAll('.node')
      .data(treeData2.descendants())
      .enter().append('g')
      .attr('class', 'node')
      .attr('transform', (d: any) => `translate(${d.y},${d.x})`)
      .style('cursor', 'pointer')
      .on('click', (_event: any, d: any) => {
        setSelectedNode(d.data);
        onNodeClick?.(d.data);
      });

    renderNodeCircles(node);
    renderNodeLabels(node);
    renderExecutionTimes(node);
    renderUtilityScores(node);
  };

  const renderNodeCircles = (node: any) => {
    node.append('circle')
      .attr('r', 10)
      .style('fill', (d: any) => getStatusColor(d.data.status))
      .style('stroke', (d: any) => d.data.type === 'composite' ? '#333' : '#666')
      .style('stroke-width', '2px');
  };

  const renderNodeLabels = (node: any) => {
    node.append('text')
      .attr('dy', '.35em')
      .attr('x', (d: any) => d.children || d._children ? -13 : 13)
      .style('text-anchor', (d: any) => d.children || d._children ? 'end' : 'start')
      .style('font-size', '12px')
      .style('font-family', 'Arial, sans-serif')
      .text((d: any) => d.data.name);
  };

  const renderExecutionTimes = (node: any) => {
    node.filter((d: any) => d.data.executionTime)
      .append('text')
      .attr('dy', '1.5em')
      .attr('x', 0)
      .style('text-anchor', 'middle')
      .style('font-size', '10px')
      .style('fill', '#666')
      .text((d: any) => `${d.data.executionTime?.toFixed(1)}ms`);
  };

  const renderUtilityScores = (node: any) => {
    node.filter((d: any) => d.data.utilityScore !== undefined)
      .append('text')
      .attr('dy', '-1.2em')
      .attr('x', 0)
      .style('text-anchor', 'middle')
      .style('font-size', '10px')
      .style('fill', '#007acc')
      .text((d: any) => `U: ${d.data.utilityScore?.toFixed(2)}`);
  };

  useEffect(() => {
    renderTree();
  }, [treeData, width, height, onNodeClick]);

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'running': return '#ffa500';
      case 'success': return '#4caf50';
      case 'failure': return '#f44336';
      case 'ready': return '#e0e0e0';
      default: return '#e0e0e0';
    }
  };

  return (
    <div className="behavior-tree-visualizer">
      <div className="controls" style={{ marginBottom: '10px' }}>
        <div className="legend">
          <span className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#e0e0e0' }}></div>
            Ready
          </span>
          <span className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#ffa500' }}></div>
            Running
          </span>
          <span className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#4caf50' }}></div>
            Success
          </span>
          <span className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#f44336' }}></div>
            Failure
          </span>
        </div>
      </div>
      
      <svg
        ref={svgRef}
        width={width}
        height={height}
        style={{ border: '1px solid #ccc', backgroundColor: '#fafafa' }}
      />
      
      {selectedNode && (
        <div className="node-details" style={{ 
          marginTop: '10px', 
          padding: '10px', 
          border: '1px solid #ccc',
          backgroundColor: '#f9f9f9',
          borderRadius: '4px'
        }}>
          <h4>Node Details</h4>
          <p><strong>Name:</strong> {selectedNode.name}</p>
          <p><strong>Type:</strong> {selectedNode.type}</p>
          <p><strong>Status:</strong> {selectedNode.status}</p>
          {selectedNode.executionTime && (
            <p><strong>Execution Time:</strong> {selectedNode.executionTime.toFixed(2)}ms</p>
          )}
          {selectedNode.utilityScore !== undefined && (
            <p><strong>Utility Score:</strong> {selectedNode.utilityScore.toFixed(3)}</p>
          )}
        </div>
      )}
      
      <style>{`
        .behavior-tree-visualizer {
          font-family: Arial, sans-serif;
        }
        
        .legend {
          display: flex;
          gap: 15px;
          align-items: center;
        }
        
        .legend-item {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
        }
        
        .legend-color {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          border: 1px solid #666;
        }
        
        .node-details h4 {
          margin: 0 0 10px 0;
          color: #333;
        }
        
        .node-details p {
          margin: 5px 0;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
};

export default BehaviorTreeVisualizer;
