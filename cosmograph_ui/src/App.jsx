import React, { useEffect,useRef } from 'react'
import { Cosmograph,CosmographProvider } from '@cosmograph/react'
import "./App.css"



export default function App({ data }) {
  const cosmographRef = useRef(null)
  const graphRef = useRef(null);

  const {
    backgroundColor = "transparent",
    linkArrows = false,
    scaleNodesOnZoom = false,
    simulationGravity = 0.25,
    simulationRepulsion = 1,
    simulationRepulsionTheta = 1.15,
    simulationLinkDistance = 10,
    simulationFriction = 0.85,
    showLinks = true,
  } = data.params || {};

  const playPause = () => {
        if ((cosmographRef.current)?.isSimulationRunning) {
            (cosmographRef.current)?.pause();
        } else {
            (cosmographRef.current)?.start();
        }
    }
  const fitView = () => {
        (cosmographRef.current)?.fitView();
        graphRef.current?.scrollIntoView({ behavior: 'smooth' });
    }

  return (
    <div ref={graphRef}>
    <CosmographProvider>
    <Cosmograph
      ref={cosmographRef}
      backgroundColor="transparent"
      nodes={data.nodes}
      links={data.links}
      linkArrows={linkArrows}
      nodeColor={(d) => d.colour ?? "blue"}
      nodeSize={(d) => d.size ?? 5}
      scaleNodesOnZoom={scaleNodesOnZoom}
      nodeLabelColor={(d) => d.colour ?? "blue"}
      nodeLabelAccessor={(d) => d.label}
      simulationGravity={simulationGravity}
      simulationRepulsion={simulationRepulsion}
      simulationRepulsionTheta={simulationRepulsionTheta}
      simulationLinkDistance={simulationLinkDistance}
      simulationFriction={simulationFriction}
      showLinks={showLinks}
    />
      <div className="controls">
        <button
          onClick={playPause}
          className="control-button"
        >
          Pause/Play
        </button>
        <button
          onClick={fitView}
          className="control-button"
        >
          Fit
        </button>
      </div>
    </CosmographProvider>
    </div>
  )
}
