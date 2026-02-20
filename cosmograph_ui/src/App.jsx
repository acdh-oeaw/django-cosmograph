import React, { useEffect, useRef, useState } from 'react'
import { Cosmograph, CosmographProvider, useCosmograph, prepareCosmographData } from '@cosmograph/react'

export default function App({ data }) {
  const cosmographRef = useRef(null)
  const graphRef = useRef(null);
  const [config, setConfig] = useState({})

  // Controls will use the hook below (must be inside provider)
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

  useEffect(() => {
    // Prepare data for Cosmograph v2 API (points + links)
    let mounted = true
    const prepare = async () => {
      if (!data) return
      const dataConfig = {
        points: { pointIdBy: 'id' },
        links: { linkSourceBy: 'source', linkTargetsBy: ['target'] },
      }
      const result = await prepareCosmographData(dataConfig, data.nodes, data.links)
      if (!result) return
      const { points, links, cosmographConfig } = result
      if (mounted) setConfig({
        points,
        links,
        ...cosmographConfig,
        // map per-point fields into Cosmograph v2 config
      })
    }
    prepare()
    return () => { mounted = false }
  }, [data])

  return (
    <div ref={graphRef}>
    <CosmographProvider>
      <Cosmograph
        ref={cosmographRef}
        backgroundColor="transparent"
        {...config}
        // point color/size provided via config keys (see prepareCosmographData result)
        scalePointsOnZoom={false}
        pointLabelAccessor={(d) => d.label}
        simulationGravity={0.25}
        simulationRepulsion={1}
        simulationRepulsionTheta={1.15}
        simulationLinkDistance={10}
        simulationFriction={0.85}
      />

      <Controls playPause={playPause} fitView={fitView} />
    </CosmographProvider>
    </div>
  )
}

function Controls({ playPause, fitView }) {
  // must be a child of CosmographProvider to use the hook
  const { cosmograph } = useCosmograph()

  const handlePlayPause = () => {
    if (cosmograph?.isSimulationRunning) cosmograph.pause()
    else cosmograph?.start()
  }

  const handleFit = () => {
    cosmograph?.fitView()
  }

  return (
    <div className="controls">
      <button onClick={() => { playPause(); handlePlayPause() }} className="control-button">Pause/Play</button>
      <button onClick={() => { fitView(); handleFit() }} className="control-button">Fit</button>
    </div>
  )
}
