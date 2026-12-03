window.addEventListener("load", function() {
    //Retrieving Important DOM Elements
    const canvas = document.getElementById("myCanvas");
    const ctx = canvas.getContext("2d");
    const shapeSelect = document.getElementById("shapeSelect");
    const colorPicker = document.getElementById("colorPicker");
    const sizePicker = document.getElementById("sizePicker");
    const sizeValue = document.getElementById("sizeValue");
    const clearButton = document.getElementById("clearCanvas");
    const undoButton = document.getElementById("undo");
    const moveModeButton = document.getElementById("moveMode");
    //Flag for Move Mode
    let moveMode = false; 
    //Main Array of Shapes
    let shapes = [];
    //Variables for Dragging Shapes
    let selectedShape = null;
    let offsetX = 0, offsetY = 0;
    let isDragging = false;
    let justDragged = false;

    //Shape Class (Parent Class)
    class Shape {
        constructor(x, y, color, size, type) {
            this.x = x;
            this.y = y;
            this.color = color;
            this.size = size;
            this.type = type;
        }
        draw(ctx) {}
    }

    //Circle Class (Child Class)
    class Circle extends Shape {
        draw(ctx) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, 2 * Math.PI);
            ctx.fillStyle = this.color;
            ctx.fill();
            ctx.closePath();
        }
    }
    //Rectangle Class (Child Class)
    class Rectangle extends Shape {
        draw(ctx) {
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
        }
    }
    //Triangle Class (Child Class)
    class Triangle extends Shape {
        draw(ctx) {
            ctx.beginPath();
            ctx.moveTo(this.x, this.y - this.size);
            ctx.lineTo(this.x - this.size, this.y + this.size);
            ctx.lineTo(this.x + this.size, this.y + this.size);
            ctx.closePath();
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }
    //Redraw Canvas Function
    function redrawCanvas() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        shapes.forEach(shape => shape.draw(ctx));
    }
    //Canvas Click Event Listener
    canvas.addEventListener("click", function(event) {
        if (justDragged) {   //Check if the shape was just dragged
            justDragged = false; //Reset the flag
            return;
        }
        //The following code is for moving the shape
        const x = event.offsetX;  //Get the x coordinate of the click
        const y = event.offsetY;  //Get the y coordinate of the click

        if (moveMode) { //Check if move mode is enabled
            selectedShape = getClosestShape(x, y); //Get the closest shape to the click
            if (selectedShape) {
                offsetX = x - selectedShape.x; //Calculate the offset x
                offsetY = y - selectedShape.y; //Calculate the offset y
                isDragging = true; //Set the dragging flag to true
            }
        } else {
            //Get the selected shape type, color and size
            const shapeType = shapeSelect.value;
            const color = colorPicker.value;
            const size = parseInt(sizePicker.value);
            let shape;
            //Create the shape based on the selected shape type
            if (shapeType === "circle") {
                shape = new Circle(x, y, color, size, "circle");
            } else if (shapeType === "rectangle") {
                shape = new Rectangle(x, y, color, size, "rectangle");
            } else if (shapeType === "triangle") {
                shape = new Triangle(x, y, color, size, "triangle");
            }
            //Push the shape to the shapes array
            if (shape) {
                shapes.push(shape);
                redrawCanvas(); //Redraw the canvas
                localStorage.setItem("shapes", JSON.stringify(shapes)); //Save the shapes to local storage
            }
        }
    });
    //Canvas Mouse Down Event Listener
    canvas.addEventListener("mousedown", function(event) {
        if (!moveMode) return;  //Check if move mode is enabled
        const x = event.offsetX; //Get the x coordinate of the click
        const y = event.offsetY; //Get the y coordinate of the click
        selectedShape = getClosestShape(x, y); //Get the closest shape to the click

        if (selectedShape) { //Check if a shape was selected
            offsetX = x - selectedShape.x; //Calculate the offset x
            offsetY = y - selectedShape.y; //Calculate the offset y
            isDragging = true; //Set the dragging flag to true
        }
    });
    //Canvas Mouse Move Event Listener
    canvas.addEventListener("mousemove", function(event) {
        if (isDragging && selectedShape) { //Check if dragging is enabled and a shape is selected
            selectedShape.x = event.offsetX - offsetX; //Set the x coordinate of the shape
            selectedShape.y = event.offsetY - offsetY; //Set the y coordinate of the shape
            redrawCanvas(); //Redraw the canvas
            justDragged = true; //Set the just dragged flag to true
        }
    });

    //Canvas Mouse Up Event Listener
    canvas.addEventListener("mouseup", function() {
        isDragging = false; //Set the dragging flag to false
        selectedShape = null; //Reset the selected shape
    });
    //Move Mode Button Click Event Listener
    moveModeButton.addEventListener("click", function() {
        moveMode = !moveMode; //Toggle the move mode flag
        moveModeButton.classList.toggle("active", moveMode); //Toggle the active class for the button
    });
    //Clear Button Click Event Listener
    clearButton.addEventListener("click", function() {
        shapes = []; //Clear the shapes array
        redrawCanvas(); 
        localStorage.removeItem("shapes"); //Remove the shapes from local storage
    });
    //Undo Button Click Event Listener
    undoButton.addEventListener("click", function() {
        shapes.pop(); //Remove the last shape from the shapes array
        redrawCanvas();
        localStorage.setItem("shapes", JSON.stringify(shapes)); //Save the shapes to local storage
    });
    //Shape Select Change Event Listener
    shapeSelect.addEventListener("change", function() {
        localStorage.setItem("selectedShape", shapeSelect.value);
    });
    //Color Picker Input Event Listener
    colorPicker.addEventListener("input", function() {
        localStorage.setItem("selectedColor", colorPicker.value);
    });
    //Size Picker Input Event Listener
    sizePicker.addEventListener("input", function() {
        const size = sizePicker.value;
        sizeValue.textContent = size;
        localStorage.setItem("selectedSize", size);
    });
    //Load Settings Function (Saves color, shape and size)
    function loadSettings() {
        const savedShape = localStorage.getItem("selectedShape");
        if (savedShape) {
            shapeSelect.value = savedShape;
        }
        const savedColor = localStorage.getItem("selectedColor");
        if (savedColor) {
            colorPicker.value = savedColor;
        }
        const savedSize = localStorage.getItem("selectedSize");
        if (savedSize) {
            sizeValue.textContent = savedSize;
        }
    }

    //Load Shapes Function (Loads the shapes from local storage)
    function loadShapes() {
        const savedShapes = localStorage.getItem("shapes");
        if (savedShapes) {
            shapes = JSON.parse(savedShapes).map(shape => {
                switch (shape.type) {
                    case "circle":
                        return new Circle(shape.x, shape.y, shape.color, shape.size, shape.type);
                    case "rectangle":
                        return new Rectangle(shape.x, shape.y, shape.color, shape.size, shape.type);
                    case "triangle":
                        return new Triangle(shape.x, shape.y, shape.color, shape.size, shape.type);
                    default:
                        return null;
                }
            });
            redrawCanvas();
        }
    }
    //Get Closest Shape Function
    function getClosestShape(x, y) {
        let closestShape = null; //Initialize the closest shape to null
        let closestDistance = Infinity; //Initialize the closest distance to infinity

        for (let shape of shapes) { //Loop through the shapes array
            let dx = x - shape.x; //Calculate the x distance to the shape
            let dy = y - shape.y; //Calculate the y distance to the shape
            let distance = Math.sqrt(dx * dx + dy * dy); //Calculate the distance to the shape

            if (distance < 50 && distance < closestDistance) { //Check if the distance is less than 50 and less than the closest distance
                closestDistance = distance; //Set the closest distance to the distance
                closestShape = shape; //Set the closest shape to the shape
            }
        }
        return closestShape; //Return the closest shape
    }
    //Load Settings and Shapes
    loadSettings(); 
    loadShapes();
});
