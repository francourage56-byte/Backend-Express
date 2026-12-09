import Book from "../models/book.model.js";

import uploadToCloudinary from "../helpers/cloudinary.helper.js";
import fs from "fs";

// let books = [
//   {
//     id: 1,
//     title: "book 1",
//   },

//   {
//     id: 2,
//     title: "book 2",
//   },

//   {
//     id: 3,
//     title: "book 3",
//   },
// ];

const getBooks = async (req, res) => {
  // res.status(200).json({
  //   message: "Books fetched successfully",
  //   data: books,
  // });

  try {
    const book = await Book.find();
    if (books?.length > 0) {
      res.status(200).json({
        message: "Books fetch successfully",
        data: books,
      });
    } else {
      res.status(400).json({
        message: "Books not found",
      });
    }
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
};

const getBookById = async (req, res) => {
  // const book = books.find((item) => item.id == req.params.id);

  // if (book) {
  //   res.status(200).json({
  //     message: "Books fetched successfully",
  //     data: book,
  //   });
  // } else {
  //   req.status(404).json({
  //     message: "Books not found",
  //   });
  // }

  try {
    const bookId = req.params.id;
    const book = await Book.findById(bookId);

    if (!book) {
      res.status(404).json({
        message: "Book not found",
      });
    } else {
      res.status(200).json({
        message: "Book fetched successfully",
        data: book,
      });
    }
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
};

const createBook = async (req, res) => {
  // const newBook = {
  //   id: Math.floor(Math.random() * 1000),
  //   title: req.body.title,
  // };

  // books.push(newBook);

  // res.status(201).json({
  //   message: "Book created successfully",
  //   data: newBook,
  // });

  try {
    // const title = req.body.title;
    // const author = req.body.author;
    // const year = req.body.author;

    const { title, author, year } = req.body;

    let cover_page = { url: "", publicId: "" };

    if (req.file) {
      const { url, publicId } = await uploadToCloudinary(req.file.path);
      cover_page = { url, publicId };

      fs.unlinkSync(req.file.path);
    }

    console.log(title, author, year);

    const book = await Book.create({
      title: title,
      author: author,
      year: year,
      cover_page: cover_page,
    });

    console.log("Created book:", book);

    res.status(201).json({
      message: "book created successfully",
      data: book,
    });
  } catch (error) {
    console.error("create error", error);
    res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
};

const updateBook = async (req, res) => {
  // const findBook = books.find((item) => item.id === Number(req.params.id));
  // if (findBook) {
  //   findBook.title = req.body.title || findBook.title;
  //   res.status(200).json({
  //     message: "Book update successfully",
  //     data: findBook,
  //   });
  // } else {
  //   res.status(404).json({
  //     message: "Book not found",
  //   });
  // }

  try {
    const bookId = req.params.id;
    const title = req.body.title;
    const year = req.body.year;

    const book = await Book.findByIdAndUpdate(
      bookId,

      {
        title: title,
        year: year,
      },
      { new: true },
    );

    res.status(200).json({
      message: "Book updated successfully",
      data: book,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
};

const deleteBook = async (req, res) => {
  // const findBook = books.find((item) => item.id === Number(req.params.id));

  // if (findBook) {
  //   const deleteBook = books.splice(findBook, 1);

  //   res.status(204);
  // } else {
  //   (res.status(404),
  //     json({
  //       message: "Book not found",
  //     }));
  // }

  try {
    const bookId = req.params.id;
    const book = await Book.findByIdAndDelete(bookId);

    if (!book) {
      res.status(404).json({
        message: "Book not found",
      });
    } else {
      return res.status(204);
    }
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
};

export { getBooks, getBookById, updateBook, createBook, deleteBook };
