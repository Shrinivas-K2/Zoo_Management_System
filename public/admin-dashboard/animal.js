const addAnimalForm = document.getElementById('addAnimalForm');
const messageEl = document.getElementById('animalFormMessage');
const showAnimalsBtn = document.getElementById('showAnimalsBtn');
const animalTableWrap = document.getElementById('animalTableWrap');
const animalTableBody = document.querySelector('#animalTable tbody');

let animalsLoaded = false;

function setMessage(text, isError = false) {
    messageEl.textContent = text;
    messageEl.style.color = isError ? '#bf2f2f' : '#2d7a46';
}

function renderAnimals(data) {
    animalTableBody.innerHTML = '';

    data.forEach((animal) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${animal.Animal_ID}</td>
            <td>${animal.Name}</td>
            <td>${animal.Species}</td>
            <td>${animal.Age}</td>
            <td>${animal.Gender}</td>
            <td>${animal.Health_Status}</td>
            <td>${animal.Feed_Schedule}</td>
            <td>${animal.Enclosure_ID}</td>
            <td>${animal.Zoo_ID}</td>
            <td>
                <button class="modify-button" data-id="${animal.Animal_ID}" title="Modify">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="delete-button" data-id="${animal.Animal_ID}" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        animalTableBody.appendChild(row);
    });
}

async function loadAnimals() {
    try {
        const response = await fetch('/animal');
        if (!response.ok) {
            throw new Error(`Failed to load animals: ${response.status}`);
        }

        const animals = await response.json();
        renderAnimals(animals);
        animalTableWrap.style.display = 'block';
        animalsLoaded = true;
        setMessage(`Loaded ${animals.length} animals from database.`);
    } catch (error) {
        console.error(error);
        setMessage('Could not load animals. Please try again.', true);
    }
}

showAnimalsBtn.addEventListener('click', async () => {
    if (!animalsLoaded) {
        showAnimalsBtn.textContent = 'Loading...';
        await loadAnimals();
        showAnimalsBtn.textContent = 'Refresh Animals';
        return;
    }

    showAnimalsBtn.textContent = 'Refreshing...';
    await loadAnimals();
    showAnimalsBtn.textContent = 'Refresh Animals';
});

addAnimalForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const animalData = {
        name: document.getElementById('name').value,
        species: document.getElementById('species').value,
        age: Number(document.getElementById('age').value),
        gender: document.getElementById('gender').value,
        healthStatus: document.getElementById('healthStatus').value,
        feedSchedule: document.getElementById('feedSchedule').value,
        enclosureId: Number(document.getElementById('enclosureId').value),
        zooId: Number(document.getElementById('zooId').value)
    };

    try {
        const response = await fetch('/animal', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(animalData)
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(text || `Request failed: ${response.status}`);
        }

        setMessage('Animal added successfully.');
        addAnimalForm.reset();

        if (animalsLoaded) {
            await loadAnimals();
        }
    } catch (error) {
        console.error(error);
        setMessage(`Could not add animal: ${error.message}`, true);
    }
});

animalTableBody.addEventListener('click', async (event) => {
    const targetButton = event.target.closest('button');
    if (!targetButton) {
        return;
    }

    const animalId = targetButton.dataset.id;
    if (!animalId) {
        return;
    }

    if (targetButton.classList.contains('modify-button')) {
        alert(`Modify animal with ID: ${animalId} (edit flow can be added next).`);
        return;
    }

    if (!targetButton.classList.contains('delete-button')) {
        return;
    }

    if (!confirm('Are you sure you want to delete this animal?')) {
        return;
    }

    try {
        const response = await fetch(`/animal/${animalId}`, { method: 'DELETE' });
        if (!response.ok) {
            throw new Error(`Failed to delete animal: ${response.status}`);
        }

        setMessage('Animal deleted successfully.');
        await loadAnimals();
    } catch (error) {
        console.error(error);
        setMessage('Could not delete animal. Please try again.', true);
    }
});
