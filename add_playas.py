import os

target = r'Z:\GitHub\MeteoXanthar\PenisMet'
inicio_path = os.path.join(target, 'src', 'screens', 'Inicio.tsx')
with open(inicio_path, 'r', encoding='utf-8') as f:
    content = f.read()

playas_code = '''
      {/* Selector de Playas de Peñíscola */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 mb-4 text-white">
        <h3 className="text-lg font-semibold mb-2">🏖️ Playas y Calas de Peníscola</h3>
        <select className="w-full bg-black/40 text-white border border-white/20 rounded-lg p-2">
          <option value="Platja Nord">Platja Nord</option>
          <option value="Platja de la Sud">Platja de la Sud</option>
          <option value="Platja de Santa Llúcia">Platja de Santa Llúcia</option>
          <option value="Platja del Pebret">Platja del Pebret</option>
          <option value="Platja de Basseta">Platja de Basseta</option>
          <option value="Platja de les Viudes">Platja de les Viudes</option>
          <option value="Platja de Irta">Platja de Irta</option>
          <option value="Cala Argilaga">Cala Argilaga</option>
          <option value="Cala Mundina">Cala Mundina</option>
          <option value="Cala del Moro">Cala del Moro</option>
        </select>
      </div>
'''

if 'Playas y Calas' not in content:
    # Insertar antes del último div o return
    pos = content.rfind('</div>')
    if pos != -1:
        content = content[:pos] + playas_code + content[pos:]
        with open(inicio_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print('Selector de playas integrado con éxito.')
