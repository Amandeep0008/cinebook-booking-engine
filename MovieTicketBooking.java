import java.util.Scanner;

public class MovieTicketBooking {
    
    static char[][] seats = new char[5][8];  // 5 rows (A-E), 8 seats each
    static Scanner sc = new Scanner(System.in);
    static int totalRevenue = 0;
    
    public static void main(String[] args) {
        initializeSeats();
        
        int choice;
        do {
            showMenu();
            choice = sc.nextInt();
            
            switch(choice) {
                case 1: displaySeats(); break;
                case 2: bookSeat(); break;
                case 3: cancelSeat(); break;
                case 4: System.out.println("Total Revenue: Rs." + totalRevenue); break;
                case 5: System.out.println("Thank you! Exiting..."); break;
                default: System.out.println("Invalid choice, try again");
            }
        } while(choice != 5);
    }
    
    static void initializeSeats() {
        for(int i = 0; i < seats.length; i++) {
            for(int j = 0; j < seats[i].length; j++) {
                seats[i][j] = 'O';
            }
        }
    }
    
    static void showMenu() {
        System.out.println("\n----- Movie Ticket Booking -----");
        System.out.println("1. View Seats");
        System.out.println("2. Book a Seat");
        System.out.println("3. Cancel a Seat");
        System.out.println("4. View Total Revenue");
        System.out.println("5. Exit");
        System.out.print("Enter choice: ");
    }
    
    static void displaySeats() {
        System.out.println("\n   1 2 3 4 5 6 7 8");
        for(int i = 0; i < seats.length; i++) {
            char rowLabel = (char)('A' + i);
            System.out.print(rowLabel + "  ");
            for(int j = 0; j < seats[i].length; j++) {
                System.out.print(seats[i][j] + " ");
            }
            System.out.println();
        }
    }
    
    static int getPrice(int rowIndex) {
        if(rowIndex == 0 || rowIndex == 1) {       // Row A, B - Premium
            return 300;
        } else if(rowIndex == 2) {                  // Row C - Standard
            return 200;
        } else {                                    // Row D, E - Economy
            return 150;
        }
    }
    
    static void bookSeat() {
        System.out.print("Enter row (A-E): ");
        char row = sc.next().toUpperCase().charAt(0);
        
        System.out.print("Enter seat number (1-8): ");
        int col = sc.nextInt();
        
        int rowIndex = row - 'A';
        int colIndex = col - 1;
        
        if(rowIndex < 0 || rowIndex >= seats.length || colIndex < 0 || colIndex >= seats[0].length) {
            System.out.println("Invalid seat! Please choose A-E and 1-8.");
            return;
        }
        
        if(seats[rowIndex][colIndex] == 'X') {
            System.out.println("Seat already booked! Choose another.");
        } else {
            seats[rowIndex][colIndex] = 'X';
            int price = getPrice(rowIndex);
            totalRevenue += price;
            System.out.println("Seat " + row + col + " booked successfully! Price: Rs." + price);
        }
    }
    
    static void cancelSeat() {
        System.out.print("Enter row (A-E): ");
        char row = sc.next().toUpperCase().charAt(0);
        
        System.out.print("Enter seat number (1-8): ");
        int col = sc.nextInt();
        
        int rowIndex = row - 'A';
        int colIndex = col - 1;
        
        if(rowIndex < 0 || rowIndex >= seats.length || colIndex < 0 || colIndex >= seats[0].length) {
            System.out.println("Invalid seat! Please choose A-E and 1-8.");
            return;
        }
        
        if(seats[rowIndex][colIndex] == 'O') {
            System.out.println("This seat is not booked.");
        } else {
            seats[rowIndex][colIndex] = 'O';
            int price = getPrice(rowIndex);
            totalRevenue -= price;
            System.out.println("Seat " + row + col + " cancelled successfully! Refunded: Rs." + price);
        }
    }
}