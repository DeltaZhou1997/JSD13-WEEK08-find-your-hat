// ประกาศ rl รอรับค่าจากแป้นพิมพ์ผู้ใช้งาน
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const hat = '👒';
const hole = '⬛';
const fieldCharacter = '🟩';
const pathCharacter = '👧';

class Field {
  constructor(field) {
    this.field = field;
    this.play = true; //เพื่อเช็คว่าจะให้เกมวนถามต่อหรือปิดเกม
    // ตามปกติ ตัวละครเริ่มที่มุมซ้ายบนคือ 0, 0 
    this.locationX = 0; // ตำแหน่งแนวนอน (ซ้าย-ขวา) เริ่มที่ 0
    this.locationY = 0; // ตำแหน่งแนวตั้ง (ขึ้น-ลง) เริ่มที่ 0

      //หาว่าตัวละคร ถูกสุ่มไปเกิดที่พิกัดไหน เพื่อตั้งค่าเริ่มต้นให้ถูกต้อง
      for (let y = 0; y < this.field.length; y++) { //จะไล่ดูทีละแถวจนครบ
            for (let x = 0; x < this.field[y].length; x++) {
                if (this.field[y][x] === pathCharacter) { //เช็คว่า สิ่งที่อยู่ในช่องนี้หน้าตาเหมือน pathCharacter (ตัวละคร 👧) หรือเปล่า
                    this.locationX = x;
                    this.locationY = y;
                }
            }
        }

  }

  print() {
    // ใช้ .map() เพื่อเชื่อม Array ด้านในแต่ละอันก่อนด้วย .join('') 
    // แล้วค่อยเชื่อมแต่ละแถวเข้าด้วยกันด้วย \n (ขึ้นบรรทัดใหม่)
    const mapString = this.field.map(row => row.join('')).join('\n');
    console.log(mapString);
  }

  // Class Methods: การเคลื่อนที่ทั้ง 4 ทิศทาง เลียนแบบท่าเดินมาจาก Visitor ในไฟล์สวนสัตว์
  //ในการเขียนตาราง Array 2 มิติ จุด (0, 0) จะเริ่มต้นที่ "มุมซ้ายบนสุด" เสมอ
    moveUp() { 
        this.field[this.locationY][this.locationX] = fieldCharacter; // คืนค่าช่องเดิมเป็นหญ้า 🟩 ถ้าไม่ใส่จะขึ้นเป็นหน้าคนเต็มไปหมด
        this.locationY -= 1; 
    }
    moveDown() { 
        this.field[this.locationY][this.locationX] = fieldCharacter; 
        this.locationY += 1; 
    }
    moveLeft() { 
        this.field[this.locationY][this.locationX] = fieldCharacter; 
        this.locationX -= 1; 
    }
    moveRight() { 
        this.field[this.locationY][this.locationX] = fieldCharacter; 
        this.locationX += 1; 
    }

    // เช็คว่าเดินได้ถูกต้อง และ update map
    updateGameLogic() {
        // 1. เช็คออกนอกพื้นที่
        if (this.locationY < 0 || this.locationY >= this.field.length ||
            this.locationX < 0 || this.locationX >= this.field[0].length) {
            console.log("🚫 You went out of bounds! Game over.");
            this.play = false;
            return;
        }

        // ดึงข้อมูลช่องที่ตัวละครเดินไปเหยียบ
        const currentSpot = this.field[this.locationY][this.locationX];

        // 2. เช็คชนะ 
        if (currentSpot === hat) {
            console.log("🎉 You found the hat! You win!");
            this.play = false;
        } 
        // 3. เช็คแพ้
        else if (currentSpot === hole) {
            console.log("💀 You fell into a hole! Game over.");
            this.play = false;
        } 
        // 4. Update Map ทิ้งรอยทางเดินไว้ (ถ้ายังไม่จบเกม)
        else {
            this.field[this.locationY][this.locationX] = pathCharacter;
        }
    }

    // ฟังก์ชันสำหรับ Random ตำแหน่งหลุม หมวก และตัวละคร
    static generateField(height, width, holePercentage = 0.2) { //ใส่ให้สร้างหลุม 20%
        // สร้างตารางพื้นสนามว่างๆ
        const field = new Array(height).fill(0).map(() => new Array(width).fill(fieldCharacter));

        // สุ่มหลุม
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                if (Math.random() < holePercentage) {
                    field[y][x] = hole;
                }
            }
        }

        // สุ่มหมวก
        const hatX = Math.floor(Math.random() * width);
        const hatY = Math.floor(Math.random() * height);
        field[hatY][hatX] = hat;

        // สุ่มตำแหน่งเกิดตัวละคร
        let startX, startY;
        do {
            startX = Math.floor(Math.random() * width);
            startY = Math.floor(Math.random() * height);
        } while (field[startY][startX] !== fieldCharacter); // สุ่มตำแหน่งตัวละคร ให้เกิดบนพื้นที่ว่างเท่านั้น ป้องกันการเกิดทับหมวกและหลุม
        
        field[startY][startX] = pathCharacter;

        const safeZones = [ //ใส่เพื่อสร้างพื้นที่ให้ตัวละครมีทางเดินอย่างน้อยหนึ่งช่องเสมอ ไม่โดนหลุมล้อม
            [startY - 1, startX], // ช่องด้านบน
            [startY + 1, startX], // ช่องด้านล่าง
            [startY, startX - 1], // ช่องด้านซ้าย
            [startY, startX + 1]  // ช่องด้านขวา
        ];

        safeZones.forEach(([y, x]) => {
            if (y >= 0 && y < height && x >= 0 && x < width && field[y][x] !== hat) {
                field[y][x] = fieldCharacter; 
            }
        });

        return field;
    }
}

const myField = new Field(Field.generateField(10, 10, 0.2)); 
//นำแผนที่ขนาด 10x10 ที่เพิ่งสุ่มเสร็จเมื่อกี้ ส่งเข้าไปในคลาส Field เพื่อสร้างให้กลายเป็น Object 
// ซึ่งพอสร้างเสร็จ มันจะมีระบบจดจำตำแหน่งผู้เล่น (this.locationX, this.locationY) และมีฟังก์ชันเดินต่างๆ ติดมาด้วย

function askForCommand() { //ถอดแบบเกมสวนสัตว์มา
    console.clear(); //ล้างหน้า terminal ไม่ให้รกตา เคลียร์ก่อนที่จะเอาคำสั่งของผู้ใช้ไปใช้งานต่อ
    console.log("👒 Welcome to Finding Your Hat! Type q to quit the game.");
    myField.print();

    rl.question("\nPlease enter Up [u] | Down [d] | Left [l] | Right [r]\n> ", (answer) => {
        const command = answer.trim().toLowerCase();

        if (command === "q") { 
            console.log("Goodbye. Thank you for visiting our game!");
            rl.close(); //ไม่ให้โปรแกรมวนลูปไปใช้คำสั่งอื่น ๆ 
            return; //การ return เฉย ๆ จะออกไปจากหน้านี้เลย แล้วกลับไปที่ stage หลัก พิมพ์อะไรไปก็จะไม่โต้ตอบแล้ว
        }

        // สั่งให้เดินตามทิศทาง
        if (command === 'u') myField.moveUp();
        else if (command === 'd') myField.moveDown();
        else if (command === 'l') myField.moveLeft();
        else if (command === 'r') myField.moveRight();
        else {
            console.log("Please type u, d, l, or r"); //หากพิมพ์ตัวอักษรที่ไม่ตรงกับข้อกำหนดมา จะขึ้นข้อความนี้
            setTimeout(askForCommand, 1000); // เอาให้มันขึ้นแบบแว้บ ๆ พอ ไม่ต้องให้มันค้าง
            return;
        }

        // เช็คเงื่อนไขหลังจากการเดิน
        myField.updateGameLogic();

        // ตรวจสอบสถานะเกมว่าไปต่อหรือจบแล้ว
        if (myField.play) {
            askForCommand(); // วนลูปถามต่อ
        } else {
            rl.close(); // ปิดเกม
        }
    });
}

// เริ่มเกม
askForCommand();





      

