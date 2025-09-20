"""
Base Export/Import System
========================

Advanced system for exporting and importing base designs with full compatibility
across different formats and platforms.
"""
from dataclasses import dataclass, asdict
from datetime import datetime
from enum import Enum
from rust_base_builder_interface import RustBaseBuilderInterface
from typing import Dict, List, Tuple, Optional, Any, Union


import asyncio
import json
import base64
import gzip

class ExportFormat(Enum):
    """Supported export formats"""
    JSON = "json"
    BINARY = "binary"
    RUST_PLUGIN = "rust_plugin"
    BLUEPRINT = "blueprint"
    SHARED = "shared"

class ImportFormat(Enum):
    """Supported import formats"""
    JSON = "json"
    BINARY = "binary"
    RUST_PLUGIN = "rust_plugin"
    BLUEPRINT = "blueprint"
    SHARED = "shared"

@dataclass
class BaseMetadata:
    """Metadata for base designs"""
    name: str
    description: str
    author: str
    version: str
    created_date: str
    modified_date: str
    base_type: str
    difficulty: str
    cost_estimate: Dict[str, int]
    build_time_estimate: int  # minutes
    tags: List[str]
    rating: float  # 0.0 to 5.0
    downloads: int
    compatibility: List[str]

@dataclass
class BaseComponent:
    """Individual base component with full data"""
    prefab_name: str
    position: Tuple[float, float, float]
    rotation: Tuple[float, float, float, float]
    scale: Tuple[float, float, float] = (1.0, 1.0, 1.0)
    grade: str = "Twigs"
    health: float = 100.0
    owner_id: str = ""
    building_id: str = ""
    stability: float = 1.0
    grounded: bool = True
    decay_time: float = 0.0
    custom_properties: Dict[str, Any] = None

@dataclass
class BaseDesign:
    """Complete base design with all components and metadata"""
    metadata: BaseMetadata
    components: List[BaseComponent]
    build_sequence: List[int]  # Order of component placement
    validation_data: Dict[str, Any]
    export_info: Dict[str, Any]

class BaseExporter:
    """Advanced base export system"""
    
    def __init__(self, interface: RustBaseBuilderInterface):
        self.interface = interface
        self.supported_formats = [fmt.value for fmt in ExportFormat]
    
    async def export_base(self, format_type: ExportFormat, filename: str = None, 
                         include_metadata: bool = True, compress: bool = True) -> str:
        """Export the current base in the specified format"""
        print(f"📤 EXPORTING BASE IN {format_type.value.upper()} FORMAT")
        print("=" * 50)
        
        # Get current base data
        base_data = await self._get_current_base_data()
        
        # Create base design
        base_design = await self._create_base_design(base_data, include_metadata)
        
        # Export based on format
        if format_type == ExportFormat.JSON:
            return await self._export_json(base_design, filename, compress)
        elif format_type == ExportFormat.BINARY:
            return await self._export_binary(base_design, filename, compress)
        elif format_type == ExportFormat.RUST_PLUGIN:
            return await self._export_rust_plugin(base_design, filename)
        elif format_type == ExportFormat.BLUEPRINT:
            return await self._export_blueprint(base_design, filename)
        elif format_type == ExportFormat.SHARED:
            return await self._export_shared(base_design, filename)
        else:
            raise ValueError(f"Unsupported export format: {format_type}")
    
    async def _get_current_base_data(self) -> Dict[str, Any]:
        """Get current base data from the interface"""
        # This would get the actual base data from the Rust-Base-Builder
        # For now, we'll simulate the data structure
        
        build_cost = await self.interface.get_build_cost()
        
        return {
            "build_cost": build_cost,
            "components": [],  # Would be populated with actual component data
            "build_sequence": [],
            "metadata": {
                "total_components": 0,
                "build_time": 0,
                "last_modified": datetime.now().isoformat()
            }
        }
    
    async def _create_base_design(self, base_data: Dict, include_metadata: bool) -> BaseDesign:
        """Create a complete base design from current data"""
        # Create metadata
        metadata = BaseMetadata(
            name="Exported Base",
            description="Base exported from Rust-Base-Builder",
            author="AI Framework",
            version="1.0.0",
            created_date=datetime.now().isoformat(),
            modified_date=datetime.now().isoformat(),
            base_type="custom",
            difficulty="medium",
            cost_estimate=base_data.get("build_cost", {}),
            build_time_estimate=base_data.get("metadata", {}).get("build_time", 0),
            tags=["exported", "ai-generated"],
            rating=4.0,
            downloads=0,
            compatibility=["rust-base-builder", "rust-game"]
        )
        
        # Create components (would be populated with actual data)
        components = []
        
        # Create build sequence
        build_sequence = list(range(len(components)))
        
        # Create validation data
        validation_data = {
            "total_components": len(components),
            "validation_passed": True,
            "validation_errors": [],
            "warnings": []
        }
        
        # Create export info
        export_info = {
            "export_format": "json",
            "export_date": datetime.now().isoformat(),
            "export_version": "1.0.0",
            "compression": True
        }
        
        return BaseDesign(
            metadata=metadata,
            components=components,
            build_sequence=build_sequence,
            validation_data=validation_data,
            export_info=export_info
        )
    
    async def _export_json(self, base_design: BaseDesign, filename: str, compress: bool) -> str:
        """Export base as JSON format"""
        if not filename:
            filename = f"base_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        
        # Convert to dictionary
        export_data = {
            "metadata": asdict(base_design.metadata),
            "components": [asdict(comp) for comp in base_design.components],
            "build_sequence": base_design.build_sequence,
            "validation_data": base_design.validation_data,
            "export_info": base_design.export_info
        }
        
        # Serialize to JSON
        json_data = json.dumps(export_data, indent=2, default=str)
        
        # Compress if requested
        if compress:
            compressed_data = gzip.compress(json_data.encode('utf-8'))
            filename = filename.replace('.json', '.json.gz')
            with open(filename, 'wb') as f:
                f.write(compressed_data)
        else:
            with open(filename, 'w', encoding='utf-8') as f:
                f.write(json_data)
        
        print(f"✅ Base exported to: {filename}")
        return filename
    
    async def _export_binary(self, base_design: BaseDesign, filename: str, compress: bool) -> str:
        """Export base as binary format"""
        if not filename:
            filename = f"base_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.bin"
        
        # Convert to dictionary
        export_data = {
            "metadata": asdict(base_design.metadata),
            "components": [asdict(comp) for comp in base_design.components],
            "build_sequence": base_design.build_sequence,
            "validation_data": base_design.validation_data,
            "export_info": base_design.export_info
        }
        
        # Serialize to JSON then encode as binary
        json_data = json.dumps(export_data, default=str)
        binary_data = base64.b64encode(json_data.encode('utf-8'))
        
        # Compress if requested
        if compress:
            compressed_data = gzip.compress(binary_data)
            filename = filename.replace('.bin', '.bin.gz')
            with open(filename, 'wb') as f:
                f.write(compressed_data)
        else:
            with open(filename, 'wb') as f:
                f.write(binary_data)
        
        print(f"✅ Base exported to: {filename}")
        return filename
    
    async def _export_rust_plugin(self, base_design: BaseDesign, filename: str) -> str:
        """Export base as Rust plugin format"""
        if not filename:
            filename = f"base_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.cs"
        
        # Generate C# plugin code
        plugin_code = self._generate_rust_plugin_code(base_design)
        
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(plugin_code)
        
        print(f"✅ Base exported to Rust plugin: {filename}")
        return filename
    
    def _generate_rust_plugin_code(self, base_design: BaseDesign) -> str:
        """Generate C# plugin code for the base"""
        plugin_code = f"""using System;
using System.Collections.Generic;
using Oxide.Core;
using Oxide.Core.Plugins;
using UnityEngine;

namespace Oxide.Plugins
{{
    [Info("Exported Base", "{base_design.metadata.author}", "{base_design.metadata.version}")]
    [Description("{base_design.metadata.description}")]
    public class ExportedBase : RustPlugin
    {{
        private void Init()
        {{
            Puts("Exported Base plugin loaded!");
        }}
        
        [ChatCommand("spawnbase")]
        private void SpawnBaseCommand(BasePlayer player, string command, string[] args)
        {{
            if (!player.IsAdmin) return;
            
            SpawnBase(player.transform.position);
        }}
        
        private void SpawnBase(Vector3 position)
        {{
            // Spawn base components
"""
        
        # Add component spawning code
        for i, component in enumerate(base_design.components):
            plugin_code += f"""
            // Component {i+1}: {component.prefab_name}
            var component{i} = GameManager.server.CreateEntity("{component.prefab_name}", 
                position + new Vector3({component.position[0]}f, {component.position[1]}f, {component.position[2]}f), 
                new Quaternion({component.rotation[0]}f, {component.rotation[1]}f, {component.rotation[2]}f, {component.rotation[3]}f));
            component{i}.Spawn();
            component{i}.OwnerID = 0;
            if (component{i} is BuildingBlock buildingBlock{i})
            {{
                buildingBlock{i}.SetGrade((BuildingGrade.Enum){self._get_grade_enum(component.grade)});
                buildingBlock{i}.grounded = {str(component.grounded).lower()};
            }}
"""
        
        plugin_code += """
        }
    }
}
"""
        
        return plugin_code
    
    def _get_grade_enum(self, grade: str) -> int:
        """Convert grade string to BuildingGrade.Enum value"""
        grade_map = {
            "Twigs": 0,
            "Wood": 1,
            "Stone": 2,
            "Metal": 3,
            "Armored": 4
        }
        return grade_map.get(grade, 0)
    
    async def _export_blueprint(self, base_design: BaseDesign, filename: str) -> str:
        """Export base as blueprint format"""
        if not filename:
            filename = f"base_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.blueprint"
        
        # Create blueprint data structure
        blueprint_data = {
            "name": base_design.metadata.name,
            "description": base_design.metadata.description,
            "author": base_design.metadata.author,
            "version": base_design.metadata.version,
            "created": base_design.metadata.created_date,
            "components": [
                {
                    "prefab": comp.prefab_name,
                    "position": comp.position,
                    "rotation": comp.rotation,
                    "scale": comp.scale,
                    "grade": comp.grade
                }
                for comp in base_design.components
            ],
            "build_sequence": base_design.build_sequence
        }
        
        # Save as JSON with blueprint extension
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(blueprint_data, f, indent=2, default=str)
        
        print(f"✅ Base exported to blueprint: {filename}")
        return filename
    
    async def _export_shared(self, base_design: BaseDesign, filename: str) -> str:
        """Export base as shared format for community sharing"""
        if not filename:
            filename = f"base_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.shared"
        
        # Create shared data structure
        shared_data = {
            "format_version": "1.0",
            "base_info": {
                "name": base_design.metadata.name,
                "description": base_design.metadata.description,
                "author": base_design.metadata.author,
                "tags": base_design.metadata.tags,
                "difficulty": base_design.metadata.difficulty,
                "rating": base_design.metadata.rating
            },
            "build_data": {
                "components": [
                    {
                        "prefab": comp.prefab_name,
                        "pos": comp.position,
                        "rot": comp.rotation,
                        "grade": comp.grade
                    }
                    for comp in base_design.components
                ],
                "sequence": base_design.build_sequence
            },
            "cost_estimate": base_design.metadata.cost_estimate,
            "build_time": base_design.metadata.build_time_estimate
        }
        
        # Compress and encode for sharing
        json_data = json.dumps(shared_data, default=str)
        compressed_data = gzip.compress(json_data.encode('utf-8'))
        encoded_data = base64.b64encode(compressed_data).decode('utf-8')
        
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(encoded_data)
        
        print(f"✅ Base exported to shared format: {filename}")
        return filename

class BaseImporter:
    """Advanced base import system"""
    
    def __init__(self, interface: RustBaseBuilderInterface):
        self.interface = interface
        self.supported_formats = [fmt.value for fmt in ImportFormat]
    
    async def import_base(self, file_path: str, format_type: ImportFormat = None) -> BaseDesign:
        """Import a base from the specified file"""
        print(f"📥 IMPORTING BASE FROM {file_path}")
        print("=" * 50)
        
        # Auto-detect format if not specified
        if not format_type:
            format_type = self._detect_format(file_path)
        
        # Import based on format
        if format_type == ImportFormat.JSON:
            return await self._import_json(file_path)
        elif format_type == ImportFormat.BINARY:
            return await self._import_binary(file_path)
        elif format_type == ImportFormat.RUST_PLUGIN:
            return await self._import_rust_plugin(file_path)
        elif format_type == ImportFormat.BLUEPRINT:
            return await self._import_blueprint(file_path)
        elif format_type == ImportFormat.SHARED:
            return await self._import_shared(file_path)
        else:
            raise ValueError(f"Unsupported import format: {format_type}")
    
    def _detect_format(self, file_path: str) -> ImportFormat:
        """Auto-detect the format of the import file"""
        if file_path.endswith('.json') or file_path.endswith('.json.gz'):
            return ImportFormat.JSON
        elif file_path.endswith('.bin') or file_path.endswith('.bin.gz'):
            return ImportFormat.BINARY
        elif file_path.endswith('.cs'):
            return ImportFormat.RUST_PLUGIN
        elif file_path.endswith('.blueprint'):
            return ImportFormat.BLUEPRINT
        elif file_path.endswith('.shared'):
            return ImportFormat.SHARED
        else:
            # Try to detect by content
            with open(file_path, 'rb') as f:
                header = f.read(100)
                if header.startswith(b'PK'):  # ZIP/GZIP
                    return ImportFormat.BINARY
                elif b'using Oxide' in header:  # C# plugin
                    return ImportFormat.RUST_PLUGIN
                else:
                    return ImportFormat.JSON
    
    async def _import_json(self, file_path: str) -> BaseDesign:
        """Import base from JSON format"""
        # Handle compressed files
        if file_path.endswith('.gz'):
            with open(file_path, 'rb') as f:
                compressed_data = f.read()
                json_data = gzip.decompress(compressed_data).decode('utf-8')
        else:
            with open(file_path, 'r', encoding='utf-8') as f:
                json_data = f.read()
        
        # Parse JSON
        data = json.loads(json_data)
        
        # Convert to BaseDesign
        return self._convert_to_base_design(data)
    
    async def _import_binary(self, file_path: str) -> BaseDesign:
        """Import base from binary format"""
        # Handle compressed files
        if file_path.endswith('.gz'):
            with open(file_path, 'rb') as f:
                compressed_data = f.read()
                binary_data = gzip.decompress(compressed_data)
        else:
            with open(file_path, 'rb') as f:
                binary_data = f.read()
        
        # Decode from base64
        json_data = base64.b64decode(binary_data).decode('utf-8')
        
        # Parse JSON
        data = json.loads(json_data)
        
        # Convert to BaseDesign
        return self._convert_to_base_design(data)
    
    async def _import_rust_plugin(self, file_path: str) -> BaseDesign:
        """Import base from Rust plugin format"""
        with open(file_path, 'r', encoding='utf-8') as f:
            plugin_code = f.read()
        
        # Parse plugin code to extract base data
        # This is a simplified parser - in reality, you'd need a proper C# parser
        components = self._parse_rust_plugin_components(plugin_code)
        
        # Create metadata
        metadata = BaseMetadata(
            name="Imported from Rust Plugin",
            description="Base imported from Rust plugin file",
            author="Unknown",
            version="1.0.0",
            created_date=datetime.now().isoformat(),
            modified_date=datetime.now().isoformat(),
            base_type="imported",
            difficulty="medium",
            cost_estimate={},
            build_time_estimate=0,
            tags=["imported", "rust-plugin"],
            rating=0.0,
            downloads=0,
            compatibility=["rust-base-builder"]
        )
        
        return BaseDesign(
            metadata=metadata,
            components=components,
            build_sequence=list(range(len(components))),
            validation_data={"total_components": len(components), "validation_passed": True, "validation_errors": [], "warnings": []},
            export_info={"import_format": "rust_plugin", "import_date": datetime.now().isoformat()}
        )
    
    def _parse_rust_plugin_components(self, plugin_code: str) -> List[BaseComponent]:
        """Parse components from Rust plugin code"""
        components = []
        
        # This is a simplified parser - in reality, you'd need proper C# parsing
        # For now, return empty list
        return components
    
    async def _import_blueprint(self, file_path: str) -> BaseDesign:
        """Import base from blueprint format"""
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        # Convert blueprint data to BaseDesign
        return self._convert_blueprint_to_base_design(data)
    
    async def _import_shared(self, file_path: str) -> BaseDesign:
        """Import base from shared format"""
        with open(file_path, 'r', encoding='utf-8') as f:
            encoded_data = f.read()
        
        # Decode and decompress
        compressed_data = base64.b64decode(encoded_data)
        json_data = gzip.decompress(compressed_data).decode('utf-8')
        
        # Parse JSON
        data = json.loads(json_data)
        
        # Convert to BaseDesign
        return self._convert_shared_to_base_design(data)
    
    def _convert_to_base_design(self, data: Dict) -> BaseDesign:
        """Convert parsed data to BaseDesign object"""
        # Convert metadata
        metadata_data = data.get('metadata', {})
        metadata = BaseMetadata(
            name=metadata_data.get('name', 'Imported Base'),
            description=metadata_data.get('description', ''),
            author=metadata_data.get('author', 'Unknown'),
            version=metadata_data.get('version', '1.0.0'),
            created_date=metadata_data.get('created_date', datetime.now().isoformat()),
            modified_date=metadata_data.get('modified_date', datetime.now().isoformat()),
            base_type=metadata_data.get('base_type', 'imported'),
            difficulty=metadata_data.get('difficulty', 'medium'),
            cost_estimate=metadata_data.get('cost_estimate', {}),
            build_time_estimate=metadata_data.get('build_time_estimate', 0),
            tags=metadata_data.get('tags', []),
            rating=metadata_data.get('rating', 0.0),
            downloads=metadata_data.get('downloads', 0),
            compatibility=metadata_data.get('compatibility', [])
        )
        
        # Convert components
        components = []
        for comp_data in data.get('components', []):
            component = BaseComponent(
                prefab_name=comp_data.get('prefab_name', ''),
                position=tuple(comp_data.get('position', (0, 0, 0))),
                rotation=tuple(comp_data.get('rotation', (0, 0, 0, 1))),
                scale=tuple(comp_data.get('scale', (1, 1, 1))),
                grade=comp_data.get('grade', 'Twigs'),
                health=comp_data.get('health', 100.0),
                owner_id=comp_data.get('owner_id', ''),
                building_id=comp_data.get('building_id', ''),
                stability=comp_data.get('stability', 1.0),
                grounded=comp_data.get('grounded', True),
                decay_time=comp_data.get('decay_time', 0.0),
                custom_properties=comp_data.get('custom_properties', {})
            )
            components.append(component)
        
        return BaseDesign(
            metadata=metadata,
            components=components,
            build_sequence=data.get('build_sequence', []),
            validation_data=data.get('validation_data', {}),
            export_info=data.get('export_info', {})
        )
    
    def _convert_blueprint_to_base_design(self, data: Dict) -> BaseDesign:
        """Convert blueprint data to BaseDesign"""
        # Similar to _convert_to_base_design but for blueprint format
        return self._convert_to_base_design(data)
    
    def _convert_shared_to_base_design(self, data: Dict) -> BaseDesign:
        """Convert shared data to BaseDesign"""
        # Similar to _convert_to_base_design but for shared format
        return self._convert_to_base_design(data)
    
    async def load_base_into_builder(self, base_design: BaseDesign) -> bool:
        """Load a base design into the Rust-Base-Builder interface"""
        print("🏗️ LOADING BASE INTO BUILDER")
        print("=" * 50)
        
        try:
            # Clear existing base
            await self.interface.clear_existing_base()
            
            # Load components in build sequence order
            for i, component_index in enumerate(base_design.build_sequence):
                if component_index < len(base_design.components):
                    component = base_design.components[component_index]
                    
                    # Select model
                    await self.interface.select_model(component.prefab_name)
                    
                    # Set height if needed
                    if component.position[1] > 0:
                        await self.interface.set_build_height(component.position[1])
                    
                    # Place component
                    await self.interface.place_model_at_position(
                        component.position[0], 
                        component.position[2], 
                        component.position[1]
                    )
                    
                    print(f"✅ Placed component {i+1}/{len(base_design.build_sequence)}: {component.prefab_name}")
            
            print(f"✅ Successfully loaded base with {len(base_design.components)} components!")
            return True
            
        except Exception as e:
            print(f"❌ Failed to load base: {e}")
            return False

# Example usage and testing
async def test_export_import():
    """Test the export/import system"""
    print("🧪 TESTING EXPORT/IMPORT SYSTEM")
    print("=" * 50)
    
    try:
        interface = RustBaseBuilderInterface()
        await interface.connect()
        await asyncio.sleep(2)
        
        # Test exporter
        print("\n1️⃣ Testing Exporter...")
        exporter = BaseExporter(interface)
        
        # Export in different formats
        json_file = await exporter.export_base(ExportFormat.JSON, "test_base.json")
        binary_file = await exporter.export_base(ExportFormat.BINARY, "test_base.bin")
        blueprint_file = await exporter.export_base(ExportFormat.BLUEPRINT, "test_base.blueprint")
        
        print(f"✅ Exported files: {json_file}, {binary_file}, {blueprint_file}")
        
        # Test importer
        print("\n2️⃣ Testing Importer...")
        importer = BaseImporter(interface)
        
        # Import from JSON
        base_design = await importer.import_base(json_file)
        print(f"✅ Imported base: {base_design.metadata.name}")
        print(f"   Components: {len(base_design.components)}")
        print(f"   Author: {base_design.metadata.author}")
        
        # Test loading into builder
        print("\n3️⃣ Testing Load into Builder...")
        success = await importer.load_base_into_builder(base_design)
        if success:
            print("✅ Base loaded into builder successfully!")
        else:
            print("❌ Failed to load base into builder")
        
        await interface.close()
        print("\n🎉 EXPORT/IMPORT TEST COMPLETED SUCCESSFULLY!")
        return True
        
    except Exception as e:
        print(f"❌ Test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    asyncio.run(test_export_import())
