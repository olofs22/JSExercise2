const searchInput = document.querySelector('#searchInput');
const validation = document.querySelector('#validation');
const userList = document.querySelector('#userList');
const backDrop = document.querySelector('#backDrop');
const modal = document.querySelector('#modal');
const closeBtn = document.querySelector('#closeBtn');
const modalContent = document.querySelector('#modalContent');

let users = [];
const postsCache = {};
async function init(){
    try {
        const response = await fetch ('https://jsonplaceholder.typicode.com/users')
        users = await response.json();
        renderList(users);
    } catch (error){
        userList.textContent = 'Failed to load student.';
    }
}

init();

searchInput.addEventListener('input', function(event){
    const query = event.target.value.trim();

    if (query.length === 1){
        validation.textContent = 'Please type at least two characters';
        renderList([]);
        return;
    }
    validation.textContent = '';

    if(query.length === 0){
        renderList(users);
        return;
    }
    const filtered = users.filter(function(user){
        return user.name.toLowerCase().includes(query.toLowerCase());
    });

    renderList(filtered);
});

    function renderList(usersToShow){
        userList.textContent = '';

    if(usersToShow.length === 0){
        const li = document.createElement('li');
        li.textContent = 'No students found';
        userList.appendChild(li);
        return;
    }
        usersToShow.forEach(function(user){
        const li = document.createElement('li');
        li.innerHTML = highlight(user.name, searchInput.value.trim());
        li.dataset.id = user.id;
        userList.appendChild(li);
    });
};

userList.addEventListener('click', function(event){
    const li = event.target.closest('li');
    if (!li || !li.dataset.id) return;

    const userId = Number(li.dataset.id);
    const user = users.find(u => u.id === userId);

    openModal(user);
});

function openModal(user){

    backDrop.classList.remove('hidden');
    modal.classList.remove('hidden');

    modalContent.textContent = '';

    const name = document.createElement('h2');
    name.textContent = user.name;

    const email = document.createElement('p');
    email.textContent = '✉ '+ user.email;

    const company = document.createElement('p');
    company.textContent = '🏢 ' + user.company.name;

    const postsTitle = document.createElement('h3');
    postsTitle.textContent = 'Latest post';

    const loading = document.createElement('p');
    loading.textContent = 'Loading posts...';
    loading.id = 'loadingText';

    modalContent.appendChild(name);
    modalContent.appendChild(email);
    modalContent.appendChild(company);
    modalContent.appendChild(postsTitle);
    modalContent.appendChild(loading);
    
const copyBtn = document.createElement('button');
copyBtn.textContent = 'Copy Email';

copyBtn.addEventListener('click', function(){
    navigator.clipboard.writeText(user.email).then(function(){
    copyBtn.textContent = 'Copied ✓';
    setTimeout(() => copyBtn.textContent = 'copyEmail', 2000);
    });
})
modalContent.appendChild(copyBtn);

fetchPosts(userId);
}
async function fetchPosts(userId){
    if(postsCache[userId]){
        renderPosts(postsCache[userId]);
        return;
    } try {
        const response = await fetch (
            'https://jsonplaceholder.typicode.com/posts?userId=' + userId
        );
        const posts = await response.json();
        const top3 = posts.slice(0, 3);

        postsCache[userId] = top3;
        renderPosts(top3);
    } catch (error) {
        const loading = document.querySelector('#loadingText');
        if (loading) loading.textContent = 'Failed to load posts.';
    }
}

function renderPosts(posts) {
    const loading = document.querySelector('#loadingText');
    if (loading) loading.remove();

    posts.forEach(function(post){
        const article = document.createElement('article');

        const title = document.createElement('strong');
        title.textContent = post.title;

        const body = document.createElement('p');
        body.textContent = post.body;

        article.appendChild(title);
        article.appendChild(body);
        modalContent.appendChild(article);
    });  
}

function closeModal(){
    backDrop.classList.add('hidden');
    modal.classList.add('hidden');
    modalContent.textContent = '';
    }
    closeBtn.addEventListener('click', closeModal);
    backDrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', function(event){
        if(event.key === 'Escape') closeModal();;
});


function highlight(text, query){
    if(!query) return text;

    const index = text.toLowerCase().indexOf(query.toLowerCase());

    const before = text.slice(0, index);
    const match = text.slice(index, index + query.length);
    const after = text.slice(index + query.length);

    return before + '<mark>' + match + '</mark>' + after;
};