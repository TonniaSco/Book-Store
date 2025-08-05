document.addEventListener("DOMContentLoaded", () => {
  const booksContainer = document.getElementById("books-container");
  const form = document.getElementById("book-form");

  function renderBooks(books) {
    booksContainer.innerHTML = "";

    books.forEach((book) => {
      const bookCard = document.createElement("div");
      bookCard.className = "bg-white shadow-md p-4 rounded-lg flex flex-col justify-between";
      bookCard.innerHTML = `
        <h3 class="text-lg font-bold">${book.title}</h3>
        <p class="text-gray-600 mb-2">Author: ${book.author}</p>
        <button data-id="${book.id}" class="delete-btn bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 mt-auto">
          Delete
        </button>
      `;
      booksContainer.appendChild(bookCard);
    });
  }

  function updateLocalStorage(books) {
    localStorage.setItem("books", JSON.stringify(books));
  }

  function fetchBooksFromAPI() {
    fetch("https://bookstore-api-six.vercel.app/api/books")
      .then((res) => res.json())
      .then((books) => {
        updateLocalStorage(books);
        renderBooks(books);
      })
      .catch((err) => {
        console.error("API fetch error:", err);
        booksContainer.innerHTML = `<p class="text-red-500">Failed to fetch books.</p>`;
      });
  }

  function fetchAndRenderBooks() {
    const localBooks = localStorage.getItem("books");
    if (localBooks) {
      renderBooks(JSON.parse(localBooks));
    } else {
      fetchBooksFromAPI();
    }
  }

  //  Add Book
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const author = document.getElementById("author").value.trim();

    if (!title || !author) {
      alert("Please enter both title and author.");
      return;
    }

    fetch("https://bookstore-api-six.vercel.app/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, author }),
    })
      .then((res) => res.json())
      .then((newBook) => {
        const books = JSON.parse(localStorage.getItem("books")) || [];
        books.push(newBook);
        updateLocalStorage(books);
        renderBooks(books);
        form.reset();
      })
      .catch((err) => {
        console.error("Add book error:", err);
        alert("Failed to add book.");
      });
  });

  //  Delete Book
  booksContainer.addEventListener("click", (e) => {
    if (e.target.classList.contains("delete-btn")) {
      const id = e.target.dataset.id;

      fetch(`https://bookstore-api-six.vercel.app/api/books/${id}`, {
        method: "DELETE",
      })
        .then(() => {
          let books = JSON.parse(localStorage.getItem("books")) || [];
          books = books.filter((book) => String(book.id) !== id);
          updateLocalStorage(books);
          renderBooks(books);
        })
        .catch((err) => {
          console.error("Delete error:", err);
          alert("Failed to delete book.");
        });
    }
  });

  //  Reset localStorage
  const clearBtn = document.getElementById("clear-storage");
  clearBtn.addEventListener("click", () => {
    localStorage.removeItem("books");
    fetchBooksFromAPI();
  });

  fetchAndRenderBooks(); //  Initial load
});