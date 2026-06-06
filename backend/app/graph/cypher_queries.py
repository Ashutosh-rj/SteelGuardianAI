from typing import List, Dict, Any
from neo4j import AsyncDriver

class KnowledgeGraphClient:
    """
    Client for executing Cypher queries against the Neo4j Knowledge Graph.
    Used by the Root Cause Analysis and Maintenance Planning agents.
    """
    def __init__(self, driver: AsyncDriver):
        self.driver = driver

    async def get_root_causes_by_symptoms(self, equipment_type: str, symptoms: List[str]) -> List[Dict[str, Any]]:
        """
        Given an equipment type and a list of observed symptoms (e.g., 'temperature', 'vibration'),
        traverse the graph to find the most likely failure modes and their associated components.
        """
        query = """
        MATCH (eq:EquipmentType {name: $equipment_type})-[:HAS_COMPONENT_TYPE]->(c:ComponentType)
        MATCH (c)-[:SUSCEPTIBLE_TO]->(fm:FailureMode)-[:EXHIBITS_SYMPTOM]->(sym:Symptom)
        WHERE sym.type IN $symptoms
        RETURN c.name AS component, fm.name AS failure_mode, fm.description AS description, collect(sym.name) AS matched_symptoms
        ORDER BY size(matched_symptoms) DESC
        """
        
        async with self.driver.session() as session:
            result = await session.run(query, equipment_type=equipment_type, symptoms=symptoms)
            records = await result.data()
            return records

    async def get_solutions_for_failure_mode(self, failure_mode_name: str) -> List[Dict[str, Any]]:
        """
        Given a specific failure mode, retrieve mitigation solutions, estimated downtime, cost, 
        and any required spare parts.
        """
        query = """
        MATCH (fm:FailureMode {name: $failure_mode_name})<-[:MITIGATES]-(sol:Solution)
        OPTIONAL MATCH (sol)-[:REQUIRES_PART]->(sp:SparePart)
        RETURN sol.name AS solution, sol.downtime_hours AS downtime, sol.cost AS cost, 
               collect({part_name: sp.name, stock: sp.stock_level}) AS required_parts
        """
        
        async with self.driver.session() as session:
            result = await session.run(query, failure_mode_name=failure_mode_name)
            records = await result.data()
            return records

    async def get_historical_failures(self, component_name: str) -> List[Dict[str, Any]]:
        """
        Look up historical instances of component failures.
        (Assumes a richer graph where historical maintenance logs are mapped to components).
        """
        query = """
        MATCH (c:ComponentType {name: $component_name})-[:HAS_HISTORY]->(log:MaintenanceLog)
        RETURN log.date AS date, log.description AS description, log.downtime AS downtime
        ORDER BY log.date DESC LIMIT 5
        """
        
        async with self.driver.session() as session:
            result = await session.run(query, component_name=component_name)
            records = await result.data()
            return records

    async def close(self):
        await self.driver.close()
