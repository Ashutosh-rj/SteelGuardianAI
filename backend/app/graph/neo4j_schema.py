from neo4j import GraphDatabase, AsyncGraphDatabase
import logging

logger = logging.getLogger(__name__)

# Define schema constraints and indexes
SCHEMA_QUERIES = [
    # Constraints (ensure uniqueness and existance)
    "CREATE CONSTRAINT unique_equipment IF NOT EXISTS FOR (e:Equipment) REQUIRE e.id IS UNIQUE;",
    "CREATE CONSTRAINT unique_component IF NOT EXISTS FOR (c:Component) REQUIRE c.id IS UNIQUE;",
    "CREATE CONSTRAINT unique_failure_mode IF NOT EXISTS FOR (f:FailureMode) REQUIRE f.id IS UNIQUE;",
    "CREATE CONSTRAINT unique_symptom IF NOT EXISTS FOR (s:Symptom) REQUIRE s.id IS UNIQUE;",
    "CREATE CONSTRAINT unique_solution IF NOT EXISTS FOR (sol:Solution) REQUIRE sol.id IS UNIQUE;",
    "CREATE CONSTRAINT unique_spare_part IF NOT EXISTS FOR (p:SparePart) REQUIRE p.id IS UNIQUE;",
    
    # Indexes (for faster lookups)
    "CREATE INDEX equipment_type_idx IF NOT EXISTS FOR (e:Equipment) ON (e.type);",
    "CREATE INDEX component_type_idx IF NOT EXISTS FOR (c:Component) ON (c.type);",
]

# Define base initialization data
# This sets up the ontological structure of the knowledge graph
INITIAL_DATA_QUERIES = [
    # Example ontology for a Furnace
    """
    MERGE (f:EquipmentType {name: 'Furnace'})
    MERGE (c1:ComponentType {name: 'Heating Element'})
    MERGE (c2:ComponentType {name: 'Temperature Sensor'})
    MERGE (c3:ComponentType {name: 'Cooling System'})
    
    MERGE (f)-[:HAS_COMPONENT_TYPE]->(c1)
    MERGE (f)-[:HAS_COMPONENT_TYPE]->(c2)
    MERGE (f)-[:HAS_COMPONENT_TYPE]->(c3)
    
    MERGE (fm1:FailureMode {id: 'FM-001', name: 'Element Burnout', description: 'Heating element exceeded maximum thermal load.'})
    MERGE (fm2:FailureMode {id: 'FM-002', name: 'Sensor Drift', description: 'Temperature sensor calibration drifted over time.'})
    
    MERGE (c1)-[:SUSCEPTIBLE_TO]->(fm1)
    MERGE (c2)-[:SUSCEPTIBLE_TO]->(fm2)
    
    MERGE (sym1:Symptom {id: 'SYM-001', name: 'High Temperature Variance', type: 'temperature'})
    MERGE (sym2:Symptom {id: 'SYM-002', name: 'Current Spikes', type: 'current'})
    
    MERGE (fm1)-[:EXHIBITS_SYMPTOM]->(sym2)
    MERGE (fm2)-[:EXHIBITS_SYMPTOM]->(sym1)
    
    MERGE (sol1:Solution {id: 'SOL-001', name: 'Replace Heating Element', downtime_hours: 4.5, cost: 1200})
    MERGE (sol2:Solution {id: 'SOL-002', name: 'Recalibrate Sensor', downtime_hours: 1.0, cost: 150})
    
    MERGE (sol1)-[:MITIGATES]->(fm1)
    MERGE (sol2)-[:MITIGATES]->(fm2)
    
    MERGE (sp1:SparePart {id: 'SP-001', name: 'Ceramic Heater Element 500kW', stock_level: 12})
    MERGE (sol1)-[:REQUIRES_PART]->(sp1)
    """
]

async def initialize_schema(uri: str, user: str, password: str):
    """
    Connects to Neo4j and initializes the schema (constraints, indexes, and base ontology).
    """
    try:
        driver = AsyncGraphDatabase.driver(uri, auth=(user, password))
        async with driver.session() as session:
            for query in SCHEMA_QUERIES:
                await session.run(query)
                logger.info(f"Executed schema query: {query.split(' ')[1]}...")
            
            for query in INITIAL_DATA_QUERIES:
                await session.run(query)
                logger.info("Executed base ontology initialization.")
                
        await driver.close()
        logger.info("Neo4j schema initialization complete.")
    except Exception as e:
        logger.error(f"Failed to initialize Neo4j schema: {e}")

if __name__ == "__main__":
    import asyncio
    import os
    # For standalone execution
    uri = os.getenv("NEO4J_URI", "bolt://localhost:7687")
    user = os.getenv("NEO4J_USER", "neo4j")
    password = os.getenv("NEO4J_PASSWORD", "password")
    
    logging.basicConfig(level=logging.INFO)
    asyncio.run(initialize_schema(uri, user, password))
