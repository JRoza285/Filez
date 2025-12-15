-- TODO
DROP TABLE IF EXISTS folders CASCADE;
DROP TABLE IF EXISTS files CASCADE;

CREATE TABLE folders (
    id SERIAL PRIMARY KEY,
    name text NOT NULL UNIQUE

);

CREATE TABLE files (
    id serial PRIMARY KEY,
    name text NOT NULL,
    size integer NOT NULL,
    folder_id integer NOT NULL REFERENCES,
    folders(id) ON DELETE CASCADE,
    UNIQUE (name, folder_id)
);