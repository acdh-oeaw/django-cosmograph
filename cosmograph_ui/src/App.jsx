import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Cosmograph,
  CosmographProvider,
  prepareCosmographData
} from '@cosmograph/react'

function Legend({ legend, toggleGroup }) {
  const legendBoxStyle = {
    position: 'absolute',
    top: '5rem',
    right: '2.5rem',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
    background: '#fff',
    padding: '1rem',
    borderRadius: '0.25rem',
    fontSize: '0.875rem',
    zIndex: 10
  }

  const legendDotStyle = {
    width: '0.9rem',
    height: '0.9rem',
    display: 'inline-block',
    borderRadius: '9999px',
    marginRight: '0.5rem',
    flexShrink: 0
  }

  return (
    <div style={legendBoxStyle}>
      {legend.map(({ group, colour, selected }) => (
        <label
          key={group}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: 6,
            cursor: 'pointer'
          }}
        >
          <input
            type="checkbox"
            checked={selected}
            onChange={() => toggleGroup(group)}
          />
          <span
            style={{
              ...legendDotStyle,
              backgroundColor: colour
            }}
          />
          <span>{group}</span>
        </label>
      ))}
    </div>
  )
}

export default function App({ data, params, legend: initialLegend }) {
  const cosmographRef = useRef(null)
  const graphRef = useRef(null)

  const [legend, setLegend] = useState(() =>
    (Array.isArray(initialLegend) ? initialLegend : []).map(item => ({
      ...item,
      selected: item.selected ?? true
    }))
  )

  useEffect(() => {
    setLegend(
      (Array.isArray(initialLegend) ? initialLegend : []).map(item => ({
        ...item,
        selected: item.selected ?? true
      }))
    )
  }, [initialLegend])

  const [prepared, setPrepared] = useState(null)

  const selectedGroups = useMemo(
    () => Object.fromEntries(legend.map(({ group, selected }) => [group, selected])),
    [legend]
  )

  const colourMap = useMemo(
    () => Object.fromEntries(legend.map(({ group, colour }) => [group, colour])),
    [legend]
  )

  const safeNodes = useMemo(
    () => (Array.isArray(data?.nodes) ? data.nodes : []),
    [data?.nodes]
  )

  const safeLinks = useMemo(
    () => (Array.isArray(data?.links) ? data.links : []),
    [data?.links]
  )

  const graphNodeMap = useMemo(
    () => Object.fromEntries(safeNodes.map(n => [String(n.id), n])),
    [safeNodes]
  )

  const filteredGraph = useMemo(() => {
    const nodes = safeNodes
      .filter(node => selectedGroups[node.group] !== false)
      .map(node => ({
        ...node,
        id: String(node.id),
        color: colourMap[node.group] ?? '#3b82f6',
        size: Number(node.size) || 5
      }))

    const visibleNodeIds = new Set(nodes.map(node => node.id))

    const links = safeLinks
      .map(link => ({
        ...link,
        source: String(link.source),
        target: String(link.target)
      }))
      .filter(link => {
        const sourceNode = graphNodeMap[link.source]
        const targetNode = graphNodeMap[link.target]

        if (!sourceNode || !targetNode) return false
        return visibleNodeIds.has(link.source) && visibleNodeIds.has(link.target)
      })

    return { nodes, links }
  }, [safeNodes, safeLinks, selectedGroups, colourMap, graphNodeMap])

  const dataConfig = useMemo(
    () => ({
      points: {
        pointIdBy: 'id',
        pointLabelBy: 'label',
        pointColorBy: 'color',
        pointColorStrategy: 'direct',
        pointSizeBy: 'size'
      },
      links: {
        linkSourceBy: 'source',
        linkTargetsBy: ['target']
      }
    }),
    []
  )

  useEffect(() => {
    let cancelled = false

    async function run() {
      const result = await prepareCosmographData(
        dataConfig,
        filteredGraph.nodes,
        filteredGraph.links
      )

      if (!cancelled) {
        setPrepared(result ?? null)
      }
    }

    run()

    return () => {
      cancelled = true
    }
  }, [dataConfig, filteredGraph])

  useEffect(() => {
    graphRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const {
    backgroundColor = 'transparent',
    scaleNodesOnZoom = false,
    simulationGravity = 0.25,
    simulationRepulsion = 0.1,
    simulationRepulsionTheta = 1.7,
    simulationLinkDistance = 2,
    simulationFriction = 0.85,
    simulationCenter = 0.0,
    renderLinks = true,
    simulationDecay = 1000,
    simulationRepulsionFromMouse = 2.0,
    simulationLinkSpring = 1.0,
    curvedLinks = false,
    curvedLinkSegments = 19,
    curvedLinkWeight = 0.8,
    curvedLinkControlPointDistance = 0.5
  } = params || {}

  const toggleGroup = group => {
    setLegend(prev =>
      prev.map(item =>
        item.group === group ? { ...item, selected: !item.selected } : item
      )
    )
  }

  const playPause = () => {
    const cg = cosmographRef.current
    if (!cg) return

    if (cg.isSimulationRunning) {
      cg.pause?.()
    } else {
      cg.start?.()
    }
  }

  const fitView = () => {
    cosmographRef.current?.fitView?.()
    graphRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const controlsStyle = {
    position: 'absolute',
    top: '1.25rem',
    left: 0,
    marginLeft: '1.25rem',
    marginTop: '5rem',
    display: 'flex',
    gap: '0.5rem',
    zIndex: 10
  }

  const controlButtonStyle = {
    paddingLeft: '1rem',
    paddingRight: '1rem',
    paddingTop: '0.25rem',
    paddingBottom: '0.25rem',
    backgroundColor: '#f9fafb',
    border: '1px solid #d1d5db',
    color: '#1f2937',
    borderRadius: '0.25rem',
    transition: 'background-color 0.2s',
    cursor: 'pointer'
  }

  const wrapperStyle = {
    position: 'relative',
    width: '100%',
    height: '100vh',
    minHeight: '600px'
  }

  return (
    <div ref={graphRef} style={wrapperStyle}>
      <CosmographProvider
        nodes={filteredGraph.nodes}
        links={filteredGraph.links}
      >
        <Legend legend={legend} toggleGroup={toggleGroup} />

        {prepared && (
          <Cosmograph
            ref={cosmographRef}
            points={prepared.points}
            links={prepared.links}
            {...prepared.cosmographConfig}
            backgroundColor={backgroundColor}
            scaleNodesOnZoom={scaleNodesOnZoom}
            simulationGravity={simulationGravity}
            simulationRepulsion={simulationRepulsion}
            simulationRepulsionTheta={simulationRepulsionTheta}
            simulationLinkDistance={simulationLinkDistance}
            simulationFriction={simulationFriction}
            simulationCenter={simulationCenter}
            renderLinks={renderLinks}
            simulationDecay={simulationDecay}
            simulationRepulsionFromMouse={simulationRepulsionFromMouse}
            simulationLinkSpring={simulationLinkSpring}
            curvedLinks={curvedLinks}
            curvedLinkSegments={curvedLinkSegments}
            curvedLinkWeight={curvedLinkWeight}
            curvedLinkControlPointDistance={curvedLinkControlPointDistance}
          />
        )}

        <div style={controlsStyle}>
          <button onClick={playPause} style={controlButtonStyle}>
            Pause/Play
          </button>
          <button onClick={fitView} style={controlButtonStyle}>
            Fit
          </button>
        </div>
      </CosmographProvider>
    </div>
  )
}