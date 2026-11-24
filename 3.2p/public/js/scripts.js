const addCards = (items) => {
  items.forEach((item) => {
    const itemToAppend = `
      <div class="col s12 m6 l4">
        <div class="card hoverable">
          <div class="card-image waves-effect waves-block waves-light">
            <img class="activator" src="${item.image}" alt="${item.title}">
          </div>
          <div class="card-content">
            <span class="card-title activator grey-text text-darken-4">
              ${item.title}<i class="material-icons right">more_vert</i>
            </span>
            <p>${item.description}</p>
          </div>
          <div class="card-action">
            <a href="#modal1" class="modal-trigger teal-text text-darken-3">${item.link}</a>
          </div>
          <div class="card-reveal">
            <span class="card-title grey-text text-darken-4">
              ${item.title}<i class="material-icons right">close</i>
            </span>
            <p>${item.details}</p>
          </div>
        </div>
      </div>
    `;
    $("#card-section").append(itemToAppend);
  });
};

const getEvents = () => {
  $.get('/api/events', (response) => {
    if (response.statusCode === 200) {
      addCards(response.data);
    }
  });
};

const submitForm = (e) => {
  e.preventDefault();
  const formData = {
    first_name: $('#first_name').val(),
    last_name: $('#last_name').val(),
    email: $('#email').val(),
    event_idea: $('#event_idea').val()
  };

  console.log("Form Data Submitted:", formData);
  M.toast({ html: `Thanks ${formData.first_name}! Inquiry recorded.`, classes: 'teal darken-2 rounded' });

  $('#eventForm')[0].reset();
  const modalInstance = M.Modal.getInstance(document.getElementById('modal1'));
  modalInstance.close();
};

$(document).ready(function () {
  $('.modal').modal();
  $('#eventForm').submit(submitForm);
  getEvents();
});