CC = gcc
CFLAGS = -Wall -Wextra -O2 -std=c99
TARGET = illegal_chess

SRCS = main.c board.c piece.c rules.c move.c ai.c cheat.c dialogue.c ui.c save.c
OBJS = $(SRCS:.c=.o)

all: $(TARGET)

$(TARGET): $(OBJS)
	$(CC) $(CFLAGS) -o $@ $(OBJS) -lm

%.o: %.c
	$(CC) $(CFLAGS) -c $< -o $@

clean:
	rm -f $(OBJS) $(TARGET)

.PHONY: all clean
