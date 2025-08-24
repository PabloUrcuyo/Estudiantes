let studentModal;

document.addEventListener('DOMContentLoaded', () => {
  const el = document.getElementById('studentModal');
  if (el) studentModal = new bootstrap.Modal(el);

  // Click en fila para editar
  document.querySelectorAll('#studentsTable tbody tr.row-clickable').forEach(tr => {
    tr.addEventListener('click', async () => {
      const id = tr.dataset.id;
      openEditModal(id);
    });
  });

  // Apariencia por defecto al cargar (por si abren modal sin helper)
  setCreateAppearance();

  // ====== VALIDACIÓN EN TIEMPO REAL DEL CARNET ======
  const carneInput = document.getElementById('carne');
  if (carneInput) {
    carneInput.addEventListener('input', () => {
      const value = carneInput.value.trim();
      if (validateCarnet(value)) {
        carneInput.setCustomValidity('');      // válido
      } else {
        carneInput.setCustomValidity('invalid'); // inválido
      }
      // Si el form ya estaba en modo "was-validated", refrescamos UI
      const form = document.getElementById('studentForm');
      if (form && form.classList.contains('was-validated')) {
        // reportValidity fuerza el refresco de los mensajes nativos
        carneInput.reportValidity?.();
      }
    });
  }
});

// ================= Apariencia (NO cambia funciones) =================
function setCreateAppearance() {
  const btnSave = document.getElementById('btnSave');
  const btnDelete = document.getElementById('btnDelete');
  if (btnSave) {
    btnSave.textContent = 'Guardar';
    btnSave.classList.remove('btn-primary');
    btnSave.classList.add('btn-success');
  }
  if (btnDelete) btnDelete.style.display = 'none';
}

function setEditAppearance() {
  const btnSave = document.getElementById('btnSave');
  const btnDelete = document.getElementById('btnDelete');
  if (btnSave) {
    btnSave.textContent = 'Modificar';
    btnSave.classList.remove('btn-success');
    btnSave.classList.add('btn-primary');
  }
  if (btnDelete) btnDelete.style.display = '';
}

// ================= Acciones de modal =================
function openCreateModal() {
  clearForm();
  document.getElementById('studentModalLabel').textContent = 'Nuevo estudiante';
  setCreateAppearance();
  studentModal.show();
}

async function openEditModal(id) {
  clearForm();
  document.getElementById('studentModalLabel').textContent = 'Editar estudiante';

  try {
    const res = await fetch(`/students/${id}`);
    if (!res.ok) throw new Error('No se pudo obtener el estudiante');
    const e = await res.json();

    document.getElementById('id_estudiante').value = e.id_estudiante;
    document.getElementById('carne').value = e.carne;
    document.getElementById('nombres').value = e.nombres;
    document.getElementById('apellidos').value = e.apellidos;
    document.getElementById('direccion').value = e.direccion || '';
    document.getElementById('telefono').value = e.telefono || '';
    document.getElementById('correo_electronico').value = e.correo_electronico || '';
    document.getElementById('id_tipo_sangre').value = e.id_tipo_sangre;
    document.getElementById('fecha_nacimiento').value = e.fecha_nacimiento;

    setEditAppearance();
    studentModal.show();
  } catch (err) {
    alert(err.message);
  }
}

function clearForm() {
  const form = document.getElementById('studentForm');
  form.reset();
  form.classList.remove('was-validated');
  document.getElementById('id_estudiante').value = '';

  // limpiar estado de carnet
  const carneInput = document.getElementById('carne');
  if (carneInput) carneInput.setCustomValidity('');
}

// ================= Validación y CRUD =================
function validateCarnet(value) {
  const re = /^E(\d{3})$/;
  if (!re.test(value)) return false;
  const num = parseInt(value.slice(1), 10);
  return num >= 1 && num <= 999;
}

async function handleSave() {
  const form = document.getElementById('studentForm');
  form.classList.add('was-validated');

  // Validación extra de carnet E001-E999
  const carneInput = document.getElementById('carne');
  if (!validateCarnet(carneInput.value.trim())) {
    carneInput.setCustomValidity('invalid');
  } else {
    carneInput.setCustomValidity('');
  }

  if (!form.checkValidity()) return;

  const payload = Object.fromEntries(new FormData(form));
  const id = document.getElementById('id_estudiante').value;

  const method = id ? 'PUT' : 'POST';
  const url = id ? `/students/${id}` : '/students';

  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const msg = data?.errors?.map(e => e.msg).join('\n') || 'Error al guardar.';
      throw new Error(msg);
    }
    window.location.reload();
  } catch (err) {
    alert(err.message);
  }
}

async function handleDelete() {
  const id = document.getElementById('id_estudiante').value;
  if (!id) return;
  if (!confirm('¿Seguro que desea eliminar este registro?')) return;

  try {
    const res = await fetch(`/students/${id}`, { method: 'DELETE', headers: { 'Accept':'application/json' } });
    if (!res.ok) throw new Error('No se pudo eliminar.');
    window.location.reload();
  } catch (err) {
    alert(err.message);
  }
}
