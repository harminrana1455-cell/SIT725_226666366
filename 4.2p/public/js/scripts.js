const renderCards = (items) => {
    const container = $('#card-section');
    container.empty();
    items.forEach(item => {
        const card = `
        <div class="col s12 m6 l4">
            <div class="card medium hoverable">
                <div class="card-image">
                    <img src="${item.image}" alt="${item.title}">
                    <span class="card-title" style="background: rgba(0,0,0,0.6); width: 100%; padding: 8px 16px;">
                        ${item.title}
                    </span>
                </div>
                <div class="card-content">
                    <p><strong>Category:</strong> ${item.category} | <strong>Max:</strong> ${item.maxPlayers}</p>
                    <p><strong>Venue:</strong> ${item.venue}</p>
                    <p style="margin-top: 8px;">${item.description}</p>
                </div>
            </div>
        </div>`;
        container.append(card);
    });
};

const fetchEvents = async () => {
    const res = await fetch('/api/events');
    const json = await res.json();
    if (json.statusCode === 200) {
        renderCards(json.data);
    }
};

$(document).ready(() => {
    $('.modal').modal();
    fetchEvents();

    $('#eventForm').submit(async (e) => {
        e.preventDefault();
        const payload = {
            title: $('#title').val(),
            category: $('#category').val(),
            venue: $('#venue').val(),
            maxPlayers: Number($('#maxPlayers').val()),
            image: $('#image').val() || undefined,
            description: $('#description').val()
        };

        const res = await fetch('/api/events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            $('#eventForm')[0].reset();
            $('.modal').modal('close');
            fetchEvents();
        }
    });
});