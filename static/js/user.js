const accessToken = localStorage.getItem('access_token');
const is_staff = localStorage.getItem('is_staff');
    if (!accessToken) {
        window.location.href = '/users/login/';
    }``
    if (is_staff && is_staff === 'true') {
        window.location.href = '/users/login/';
    }
document.getElementById('logoutBtn').addEventListener('click', handleLogout);
document.getElementById('pendingRequestsBtn').addEventListener('click', pendingrequests);
document.addEventListener('DOMContentLoaded', () => {
    async function renderexistingorders() {
        try {
            const response = await fetch('/orders/get-user-orders/', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `JWT ${accessToken}`
                }
            });

            if (response.ok) {
                const existingorders = await response.json();

                // Ensure only one container exists and clear it
                let firstColumnn = document.getElementById('firstColumnn');
                if (!firstColumnn) {
                    console.warn('Creating #firstColumnn dynamically as it was missing.');
                    firstColumnn = document.createElement('div');
                    firstColumnn.id = 'firstColumnn';
                    document.body.appendChild(firstColumnn);
                }
                const allCardsre = document.querySelectorAll('.card');
                if (allCardsre.length > 0) {
                    allCardsre.forEach(card => {
                        card.remove();
                    });
                }
                console.log(existingorders)
                existingorders.forEach(order => {
                    const { current_stage: stage, name: title, user_name: user, order_amount: amount, starting_date: date, id: order_id, stage_deadline: deadline } = order;

                    if (title && user && amount && date) {
                        const card = document.createElement('div');
                        card.classList.add('card');

                        const startDate = new Date(date);                   
                        card.innerHTML = `
                            <div style="padding: 20px; border: 2px solid #ccc; border-radius: 10px; box-shadow: 2px 2px 15px rgba(0, 0, 0, 0.1); max-width: 300px; font-family: Arial, sans-serif; background-color: #f9f9f9;" class="card">
                                <p style="display: none;">id=${order_id}</p>
                                <p style="display: none;">stage=${stage}</p>

                                    <!-- Order Title -->
                                <h4 style="font-size: 24px; font-weight: bold; color: #333; margin-bottom: 10px;">
                                    📂 <strong></strong> <span style="font-weight: normal;">${title}</span>
                                </h4>

                                <!-- User Info -->
                                <p style="font-size: 18px; color: #555; margin: 5px 0;">👤 User: <strong>${user}</strong></p>

                                <!-- Order Amount -->
                                <p style="font-size: 18px; color: #555; margin: 5px 0;">💰 Order Amount: <strong>${amount}</strong></p>

                                <!-- Starting Date -->
                                <p style="font-size: 18px; color: #555; margin: 10px 0;">📅 Starting Date: <strong style="color: #007BFF;">${date}</strong></p>

                                <!-- Deadline -->
                                <p style="font-size: 18px; color: #555; margin: 10px 0;">⏳ Deadline: <strong class="deadline" style="color: #FF5733;">${deadline}</strong></p>

                                <!-- Buttons -->
                                <div class="icons" style="margin-top: 15px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
                                    <button class="editBtn" style="background-color: #007BFF; color: white; border: none; width: 100px; height: 40px; border-radius: 5px; cursor: pointer; font-size: 16px;display: none;">Edit</button>
                                    <button class="delBtn" style="background-color: red; color: white; border: none; width: 100px; height: 40px; border-radius: 5px; cursor: pointer; font-size: 16px;display: none;">Delete</button>
                                    <button class="prevBtn" style="background-color: #FFA500; color: white; border: none; width: 100px; height: 40px; border-radius: 5px; cursor: pointer; font-size: 16px;">Previous</button>
                                    <button class="nextBtn" style="background-color: green; color: white; border: none; width: 100px; height: 40px; border-radius: 5px; cursor: pointer; font-size: 16px;">Next</button>
                                </div>
                            </div>
                        `;
                        firstColumnn.appendChild(card);
                        card.querySelector('.nextBtn').addEventListener('click', () => moveCard(card, 1));
                        card.querySelector('.prevBtn').addEventListener('click', () => moveCard(card, -1));
                        card.querySelector('.delBtn').addEventListener('click', () => deletecard(card));
                        card.querySelector('.editBtn').addEventListener('click', () => openEditPopup(card));

                        function moveCard2(card, direction) {
                            const columns = document.querySelectorAll('.column'); // Select all column containers
                            const currentColumn = card.parentElement;
                            const currentIndex = Array.from(columns).indexOf(currentColumn); // Get the current column index
                            const targetIndex = currentIndex + direction; // Determine the target column index based on direction

                            if (targetIndex >= 0 && targetIndex < columns.length) {
                                columns[targetIndex].appendChild(card); // Move the card to the target column
                                card.classList.remove('flashing');
                            }
                        }

                        const stages = ["stage_1", "stage_2", "stage_3", "stage_4", "stage_5", "stage_6", "stage_7", "stage_8"];

                        function processInput(inputString) {
                            const index = stages.indexOf(inputString);
                            if (index === -1) {
                                console.log("Input string not found in the list.");
                                return;
                            }

                            for (let i = 0; i < index + 1; i++) {
                                moveCard2(card, 1);
                            }
                        }
                        processInput(stage);
                    }
                });
            } else {
                console.error('Failed to fetch existing orders:', response.status);
            }
        } catch (error) {
            console.error('Error during request:', error);
        }
        const allCardsre = document.querySelectorAll('.card');
        if (allCardsre.length > 0) {
            allCardsre.forEach(card => {
                const deadline = new Date(card.querySelector('.deadline').textContent);
                const now = new Date();
                if (deadline < now) {
                    card.style.animation = 'flash 2s infinite';  // Add flashing when the deadline has passed
                } else {
                    // card.querySelector('.card').style.border = '2px solid black';
                    card.style.animation = 'none'; // Remove flashing when deadline is in the future
                }
            });
        }
    }
    // Polling: Call renderexistingorders every 5 seconds
    setInterval(renderexistingorders, 2000);

    // Initial call to render existing orders
    renderexistingorders();
});

async function pendingrequests() {
    const refreshToken = localStorage.getItem('refresh_token') || 'None';
    if (accessToken) {
        try {
            const response = await fetch('/users/pending-users/', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `JWT ${accessToken}` // Send the access token in the Authorization header
                }
            });

            if (response.ok) {
                const data = await response.json();

                const overlay = document.getElementById('overlay');
                const pendingPopup = document.getElementById('pendingPopup');
                const pendingRequestsList = document.getElementById('pendingRequestsList');

                const pendingRequests = data;

                // Show popup and render requests
                pendingPopup.style.display = 'block';
                overlay.style.display = 'block';
                renderPendingRequests();

                overlay.onclick = () => {
                    pendingPopup.style.display = 'none';
                    overlay.style.display = 'none';
                };

                function renderPendingRequests() {
                    // Clear existing requests
                    pendingRequestsList.innerHTML = '';
                
                    // Loop through each request and render it
                    pendingRequests.forEach((req, i) => {
                        const div = document.createElement('div');
                        div.className = 'user-request';
                        div.innerHTML = `
                            <div class="request-details">
                                <p><strong>Name:</strong> ${req.username}</p>
                                <p><strong>Email:</strong> ${req.email}</p>
                            </div>
                            <div class="user-buttons">
                                <button class="approveBtn" style="background-color: #007bff; color: white; padding: 12px 20px; border: none; border-radius: 5px; font-size: 16px; font-weight: bold; cursor: pointer;" onclick="approve(${i})">Approve</button>
                                <button class="declineBtn" style="background-color: #dc3545; color: white; padding: 12px 20px; border: none; border-radius: 5px; font-size: 16px; font-weight: bold; cursor: pointer;" onclick="decline(${i})">Decline</button>
                            </div>
                        `;
                        pendingRequestsList.appendChild(div);
                    });
                }

                window.approve = i => {
                
                    const data = {
                        id: pendingRequests[i].id,
                        accept: true
                    };
                    const aresponse = fetch('/users/update-user-status/', { // Replace with your API endpoint
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `JWT ${accessToken}`
                        },
                        body: JSON.stringify(data),
                    });
            
                    ;
                    alert(`Approved: ${pendingRequests[i].username}`);
                    pendingRequests.splice(i, 1);
                    renderPendingRequests();
                };

                window.decline = i => {
                    const data = {
                        id: pendingRequests[i].id,
                        accept: false
                    };
                    const dresponse = fetch('/users/update-user-status/', { // Replace with your API endpoint
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `JWT ${accessToken}`
                        },
                        body: JSON.stringify(data),
                    });
                    alert(`Declined: ${pendingRequests[i].username}`);
                    pendingRequests.splice(i, 1);
                    renderPendingRequests();
                };
            } else {
                console.log('Logout request failed:', data.message || 'Unknown error');
            }
        } catch (error) {
            console.error('Error during logout request:', error);
        }
    } else {
        console.log('Access token or refresh token not found');
    }
}




const createOrderBtn = document.getElementById('createOrderBtn');
const popup = document.getElementById('popup');
const createBtn = document.getElementById('createBtn');
const editPopup = document.getElementById('editPopup');
const saveEditBtn = document.getElementById('saveEditBtn');
const editDateInput = document.getElementById('editDate');
const firstColumn = document.getElementById('ECEDesign'); // First column
let currentEditCard = null;

const timePeriods = [4, 3, 21, 2, 2, 2, 2];  // Time periods for each column in days

saveEditBtn.addEventListener('click', () => {
    if (currentEditCard) {
        const newDeadline = editDateInput.value;
        inputString = currentEditCard.textContent;
        let order_idedit; // Declare the variable outside the if block
    
        const idMatch = inputString.match(/id=(\d+)/);
        if (idMatch) {
            order_idedit = parseInt(idMatch[1], 10); // Assign value to the variable
            console.log(`Extracted ID: ${order_idedit}`);
        } else {
            console.log("ID not found in the string.");
            return; // Exit the function if no ID is found
        }
        const [year, month, day] = newDeadline.split("-");

        const formattedDate = `${month}/${day}/${year}`;
        const data={
            order_id: order_idedit,
            stage_deadline: formattedDate,
    
        }
        const edresponse = fetch('/orders/create-update-get-orders/', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `JWT ${accessToken}`,
            },
            body: JSON.stringify(data),
        });
        // const edresult = edresponse.json();
        // Process the response
        // if (!edresponse.ok) {
        //     throw new Error(`HTTP error! status: ${edresponse.status}`);
        // }
        

        if (newDeadline) {
            // Update the deadline in the card
            currentEditCard.querySelector('.deadline').textContent = newDeadline
            currentEditCard.classList.remove('flashing'); // Remove the flashing class if updated
            editPopup.style.display = 'none';
            overlay.style.display = 'none';
            window.location.reload()
        }
    }
});

createOrderBtn.addEventListener('click', () => {
    async function getapproverdusers(){
    const auresponse = await fetch('/users/approved-users/', { // Replace with your API endpoint
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `JWT ${accessToken}`
        }
    });
    const auResult = await auresponse.json();
    const selectElement = document.getElementById('userName');
        // Dynamically add options
        selectElement.innerHTML = '';
        auResult.forEach(userName => {
        const option = document.createElement('option'); // Create an <option> element
        option.value = userName.username; // Set the value attribute
        option.textContent = userName.username; // Set the text content
        selectElement.appendChild(option); // Append to the <select>
    });
    popup.style.display = 'block';
    overlay.style.display = 'block';
}
    getapproverdusers();
});

overlay.addEventListener('click', () => {
    popup.style.display = 'none';
    editPopup.style.display = 'none';
    overlay.style.display = 'none';
});

createBtn.addEventListener('click', () => {
async function createorder(){
    const title = document.getElementById('projectTitle').value;
    const user = document.getElementById('userName').value;
    const amount = document.getElementById('orderAmount').value;
    const date = document.getElementById('nextColumnDate').value;
    
    if (title && user && amount && date) {
        const card = document.createElement('div');
        card.classList.add('card');

        const startDate = new Date(date);
        const deadline = new Date(startDate.getTime() + timePeriods[0] * 24 * 60 * 60 * 1000); // Calculate deadline
        const formattedStartDate = startDate.toLocaleDateString('en-US');
        const formattedDeadline = deadline.toLocaleDateString('en-US');
        const data = {
            "name": title,
            "description": "This is a test order.",
            "order_amount": amount,
            "starting_date": formattedStartDate,
            "stage_deadline": formattedDeadline,
            "current_stage": "stage_1",
            "user_name": user,
            "is_flashing": false
        };
        
        const opresponse = await fetch('/orders/create-update-get-orders/', { // Replace with your API endpoint
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `JWT ${accessToken}`
            },
            body: JSON.stringify(data),
        });
        const responseData = await opresponse.json();
        window.location.reload()
    }
}
createorder();
});

function deletecard(card) {
    currentdelCard = card;
    inputString = currentdelCard.textContent;
    let order_iddel; // Declare the variable outside the if block

    const idMatch = inputString.match(/id=(\d+)/);
    if (idMatch) {
        order_iddel = parseInt(idMatch[1], 10); // Assign value to the variable
        console.log(`Extracted ID: ${order_iddel}`);
    } else {
        console.log("ID not found in the string.");
        return; // Exit the function if no ID is found
    }

    // Log to ensure function is triggered
    console.log("Delete function triggered.");

    // Show a confirmation popup
    const userConfirmed = confirm("Are you sure you want to delete this order?");
    console.log("Confirmation result:", userConfirmed); // Log user response
    if (!userConfirmed) {
        console.log("Deletion cancelled by user.");
        return; // Skip the delete process if user cancels
    }

    const data = {
        id: order_iddel,
    };

    fetch('/orders/create-update-get-orders/', {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `JWT ${accessToken}`,
        },
        body: JSON.stringify(data),
    })
        .then((response) => response.json())
        .then((delresult) => {
            console.log("Delete result:", delresult);
            location.reload(); // Reload after successful deletion
        })
        .catch((error) => {
            console.error("Error during deletion:", error);
        });
}



function openEditPopup(card) {
    currentEditCard = card;
    const currentDeadline = card.querySelector('.deadline').textContent;
    editDateInput.value = currentDeadline;
    editPopup.style.display = 'block';
    overlay.style.display = 'block';

}



function editCard(button) {
    currentEditCard = button.closest('.card');
    const deadlineText = currentEditCard.querySelector('.deadline').textContent;
    const deadlineDate = new Date(deadlineText);
    editDateInput.value = deadlineDate.toISOString().split('T')[0]; // Set date in the input
    editPopup.style.display = 'block';
    overlay.style.display = 'block';
}

function moveCard(card, direction) {
    const timePeriods = [4, 3, 21, 2, 2, 2, 2,0]; 
    
    currentmvCard = card;
    inputString = currentmvCard.textContent;
    const stageMatch = inputString.match(/stage=([\w_]+)/);

    let current_stagee = null;
    if (stageMatch && stageMatch[1]) {
        current_stagee = stageMatch[1].trim();  // Extract and trim the stage value
    }
    let order_idmv; // Declare the variable outside the if block

    const idMatchmv = inputString.match(/id=(\d+)/);
    if (idMatchmv) {
        order_idmv = parseInt(idMatchmv[1], 10); // Assign value to the variable
        console.log(`Extracted ID: ${order_idmv}`);
    } else {
        console.log("ID not found in the string.");
        return; // Exit the function if no ID is found
    }
    const stages = ["stage_1", "stage_2", "stage_3", "stage_4", "stage_5", "stage_6", "stage_7", "stage_8"];

    function processInput2(inputStringy) {
        const index = stages.indexOf(inputStringy);
        if (index === -1) {
            console.log("Input string not found in the list.");
            return -1;  // return -1 if not found
        }
        return index;  // return the index if found
        }

    // Declare variables
            // example value   // example value

    csi = processInput2(current_stagee);  // process the stage
    
    let data;
    const date = document.getElementById('nextColumnDate').value;
    const startDate = new Date(date);
    if (direction === 1) {
        const currentDate = new Date();
        const deadline = new Date(currentDate.getTime() + timePeriods[csi+1] * 24 * 60 * 60 * 1000);
        const formattedDeadline = `${String(deadline.getMonth() + 1).padStart(2, '0')}/${String(deadline.getDate()).padStart(2, '0')}/${deadline.getFullYear()}`;
        data = {
            order_id: order_idmv,
            current_stage: stages[csi + 1],
            stage_deadline:  formattedDeadline
        };
        // do something with data
    } else if (direction === -1) {
        const currentDatee = new Date();
        const deadlinee = new Date(currentDatee.getTime() + timePeriods[csi-1] * 24 * 60 * 60 * 1000);
        const formattedDeadlinee = `${String(deadlinee.getMonth() + 1).padStart(2, '0')}/${String(deadlinee.getDate()).padStart(2, '0')}/${deadlinee.getFullYear()}`;
        data = {
            order_id: order_idmv,
            current_stage: stages[csi - 1],
            stage_deadline: formattedDeadlinee   // previous stage
        };
        // do something with data
    }
    // console.log(data);
    const mvresponse = fetch('/orders/create-update-get-orders/', {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `JWT ${accessToken}`,
        },
        body: JSON.stringify(data),
    });
    const columns = document.querySelectorAll('.column'); // Select all column containers
    const currentColumn = card.parentElement;
    const currentIndex = Array.from(columns).indexOf(currentColumn); // Get the current column index
    const targetIndex = currentIndex + direction; // Determine the target column index based on direction

    if (targetIndex >= 0 && targetIndex < columns.length) {
        columns[targetIndex].appendChild(card); // Move the card to the target column

        // Get the current date (today) as the base date
        const today = new Date();
        
        // Get the time period for the target stage
        const timePeriod = timePeriods[targetIndex]; // Time period for the target column in days

        // Calculate the new deadline by adding the time period to today's date
        const newDeadline = new Date(today.getTime() + timePeriod * 24 * 60 * 60 * 1000);

        // Update the card's deadline to the new calculated deadline
        card.querySelector('.deadline').textContent = newDeadline.toLocaleDateString();

        // Optional: Reset the flashing effect after moving
        card.classList.remove('flashing');
        // const currentUrl = window.location.href;
        // window.location.href = currentUrl;
        window.location.reload();
    }
}

async function handleLogout() {
    const refreshToken = localStorage.getItem('refresh_token') || 'None';

    if (refreshToken && accessToken) {
        try {
            // Send a POST request to the logout API endpoint with the access token in the header and refresh token in the body
            const response = await fetch('/users/logout/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `JWT ${accessToken}` // Send the access token in the Authorization header
                },
                body: JSON.stringify({ refresh_token: refreshToken }) // Send the refresh token in the request body
            });

            console.log('Refresh Token:', refreshToken);
            console.log('Access Token:', accessToken);

            // Check the response status
            if (response.ok) {
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                localStorage.removeItem('is_staff');
                window.location.href = '/users/login/';
            } else {
                const data = await response.json();
                console.log('Logout request failed:', data.message || 'Unknown error');
            }
        } catch (error) {
            console.error('Error during logout request:', error);
        }
    } else {
        console.log('Access token or refresh token not found');
    }
}
        
