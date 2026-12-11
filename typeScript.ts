export {}
class User {
    public readonly id: number;
    public name: string;
    public email: string;
    private password: string;
    protected phone: string;
    private _age!: number;

    // Aggregation: the user owns notebooks, but notebooks are created outside
    // the user and can exist without it.
    private notebooks: NoteBook[] = [];

    constructor(
        id: number,
        name: string,
        email: string,
        password: string,
        phone: string,
        age: number
    ) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.phone = phone;
        this.age = age; // goes through the setter (validation)
    }

    get age(): number {
        return this._age;
    }

    set age(value: number) {
        if (value < 18 || value > 60) {
            throw new Error("Age must be between 18 and 60");
        }
        this._age = value;
    }

    public displayInfo(): void {
        console.log(
            `User Info -> ID: ${this.id}, Name: ${this.name}, Email: ${this.email}, Phone: ${this.phone}, Age: ${this._age}`
        );
    }

    // ===================== 5. Aggregation: User - NoteBook =====================
    public addNotebook(notebook: NoteBook): void {
        this.notebooks.push(notebook);
    }

    public removeNotebook(notebookId: number): void {
        this.notebooks = this.notebooks.filter((nb) => nb.id !== notebookId);
    }

    public getNotebooks(): NoteBook[] {
        return this.notebooks;
    }
}

// ===================== 2. Inheritance: Admin =====================
class Admin extends User {
    public manageNotes(notebook: NoteBook, action: "delete", noteId: number): void {
        if (action === "delete") {
            notebook.removeNote(noteId);
            console.log(`Admin ${this.name} deleted note #${noteId}`);
        }
    }

    public override displayInfo(): void {
        super.displayInfo();
        console.log("Role: Admin");
    }
}

// ===================== 3. Note (+ 6. Association with User) =====================
class Note {
    public readonly id: number;
    public title: string;
    public content: string;
    public readonly userId: number;
    // Association: every note has an author (User)
    public readonly author: User;

    constructor(id: number, title: string, content: string, author: User) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.author = author;
        this.userId = author.id;
    }

    public preview(length: number = 20): string {
        return this.content.length > length
            ? this.content.substring(0, length) + "..."
            : this.content;
    }
}

// ===================== 4. Composition: NoteBook & Notes =====================
class NoteBook {
    public readonly id: number;
    public name: string;
    // Notes are created INSIDE the notebook and die with it (Composition)
    private notes: Note[] = [];
    private nextNoteId = 1;

    constructor(id: number, name: string) {
        this.id = id;
        this.name = name;
    }

    public addNote(title: string, content: string, author: User): Note {
        const note = new Note(this.nextNoteId++, title, content, author);
        this.notes.push(note);
        return note;
    }

    public removeNote(noteId: number): void {
        this.notes = this.notes.filter((n) => n.id !== noteId);
    }

    public getNotes(): Note[] {
        return this.notes;
    }
}

// ===================== 7. Generics: Storage<T> =====================
class Storage<T> {
    private items: T[] = [];

    public addItem(item: T): void {
        this.items.push(item);
    }

    public removeItem(item: T): void {
        this.items = this.items.filter((i) => i !== item);
    }

    public getAllItems(): T[] {
        return this.items;
    }
}

// ===================== Testing =====================
const user = new User(1, "Ziad", "ziad@example.com", "12345", "01000000000", 25);
user.displayInfo();

const admin = new Admin(2, "Admin", "admin@example.com", "admin123", "01111111111", 40);
admin.displayInfo();

const notebook = new NoteBook(1, "My First Notebook");
user.addNotebook(notebook);

const n1 = notebook.addNote("Shopping", "Buy milk, eggs, bread and some fruits", user);
notebook.addNote("Study", "Finish TypeScript OOP assignment", user);
console.log(n1.preview());
console.log("Notes count:", notebook.getNotes().length);

admin.manageNotes(notebook, "delete", 1);
console.log("Notes count after delete:", notebook.getNotes().length);

const noteStorage = new Storage<Note>();
noteStorage.addItem(n1);
console.log("Stored notes:", noteStorage.getAllItems().length);

const numberStorage = new Storage<number>();
numberStorage.addItem(10);
numberStorage.addItem(20);
console.log("Numbers:", numberStorage.getAllItems());

// Invalid age -> throws error
try {
    new User(3, "Kid", "kid@example.com", "pass", "0100", 15);
} catch (e) {
    console.log((e as Error).message);
}