# Lecture notes: protocols

These notes accompany the stagekit deck "protocols" and explain its contents for reading afterwards, in the order of the slides. Build-up steps count as frames of their own in the player and in the export (103 frames in all), so the references point to frames.

The core message: a stream of readings means nothing without a frame. Once the receiver runs before the sender starts, the light itself has to say where a message starts and where it ends, and that is an agreement both sides make in advance. A protocol is such an agreement, written down so that someone else can implement it.

## Part 1: where does a message start?

**Mayday (Frame 4).** A distress call on marine radio always starts with "mayday" three times, on channel 16, which every ship listens to; the rule is laid down in the regulations for marine radio, for example in the US in [47 CFR § 80.314](https://www.law.cornell.edu/cfr/text/47/80.314). The channel hisses, and nobody knows when a call begins. A single word could drown in the noise or come about by chance, while three identical words in a row are a pattern the noise does not produce. After that the call has a fixed form: the name of the ship, its position, what has happened and what help it needs. Your receiver now faces exactly this problem.

**So far, the server said "now" (Frame 5).** In challenge 2, the course server and `run_test` took over two things that are easy to overlook. They start `send_text` and `receive_text` at the same moment, so the receiver begins reading exactly when the first color comes. And they pass `receive_text` the number of characters, so the receiver knows when the sentence is over. Your code keeps the beat, but the start and the length come from outside. Both now fall away: nobody starts the receiver together with the sender, and nobody tells it the length.

**The receiver sees the room all the time (Frame 6).** The receiver runs before the sender starts and sees readings all the time, because the room is never dark. Gray, irregular values come in, and now and then a reddish one from a lamp or a shadow. Somewhere in between is the message, and nothing about the readings says where it starts or where it ends.

**A stream of readings without a frame means nothing (Frame 7).** Readings become a message once both sides know where it starts, where it ends and what it means. No sensor and no library provides this frame; you agree on it.

**What a running receiver needs to know (Frames 8 to 10).** A checklist with three open boxes: where a message starts, where it ends, and what to do when something goes wrong. Your agreement has to answer all three, and the boxes are checked at the end of part 3. The third is the one most easily forgotten, because it never shows up as long as everything works.

## Part 2: the listener

**Round one (Frames 12 and 13).** In the experiment "The Listener" the room is the receiver, and the slide is the sender. Every color is a letter, as in the codebook warm-up: red M, green E, blue A, yellow T. The start button shows fifteen colors one after the other in a large field, and somewhere in them a four-letter word is hidden. The next step shows what was sent, TAEMATEAMEATAME: MATE, TEAM, MEAT and TAME all fit, and nothing says which one was meant. Without an agreement the room had no chance, and neither has your receiver.

**Round two (Frames 14 and 15).** The same task, but both sides agree beforehand that the word follows red blue red blue red blue. Now everybody finds the same word, TEAM, because the agreed pattern says where it starts.

**You just used a preamble (Frame 16).** The sequence of round two once more, with the agreed pattern framed and named: a preamble is an agreed, conspicuous pattern in front of the message. It carries no information of its own; it only says "from here on", and it replaces the server that used to say "now". Two properties make it useful: it is agreed on, and it does not occur in the noise. That is why it consists of active colors rather than light and dark, because an LED that is switched off looks to the sensor exactly like the room. The template of challenge 2 shows the same trap: there the space is off five times, and without a start signal a receiver cannot tell this space from the room.

**Could we use a single symbol for the preamble? (Frame 17).** Six symbols cost time in every message, so the question is obvious, and the next slide answers it with the room's own light.

**One red is not a start (Frames 18 and 19).** A receiver whose start pattern is a single red reports a start at every reddish value in the room light, three times before the real message even comes. With red and blue alternating three times as the pattern, framed in white like the preamble before, the same noise produces no false start, and the receiver finds the start exactly once. The longer the pattern, the more rarely chance builds it. If the room's readings were purely random, length would be all that counts, because every particular pattern of six symbols would be equally rare. Room light is not random, though: it changes slowly and stays on one value for a long time, so six times the same color or six times off is something the room can deliver, while a constant change between two active colors is not.

**What if the data looks like the start? (Frame 20).** Red blue three times can also turn up in the middle of the data. A receiver that searches for the pattern all the time takes it for a new start, throws away what it had and begins again in the middle. A longer preamble only lowers the probability. What really helps is to search for the pattern only while waiting, to send a length field and count instead of search, or to reserve a color for the frame and strike it from the data. There is more than one good answer, and your specification has to say which one you chose.

## Part 3: the end

**Round three (Frames 22 and 23).** The game once more, but now the words may have any length, and two of them come back to back, each after the agreed pattern. The first one is clear, EAT, because it ends where the pattern comes again. The second one can be TEA, TEAM or TEAMEAT: the next pattern ends the first word, but nothing ends the last one.

**Two ways to mark the end (Frames 24 and 25).** Both rows carry HI. A length field comes after the preamble and says how many characters follow, here 2 in one group of three symbols, red red blue. Read as digits with red 0, green 1 and blue 2, that is 0 · 9 + 0 · 3 + 2 = 2 in base 3, the same rule the codebook uses for the characters; the receiver counts along. An end marker is an agreed symbol after the last character, here white; the receiver reads until it comes. With a length field the text may contain any symbol, but the field must arrive intact, because otherwise the receiver cuts the whole message wrongly, and one group of three symbols in three colors counts only up to 26 characters. With an end marker the message may have any length, but white must never appear in the text. Neither is the right one: you pick one and write it down.

**Why one white is enough at the end (Frames 26 to 28).** The start needs six symbols, so is a single white not far too easy to fake? It is not, because the two places differ. The receiver looks for the start in the room's light, for as long as it waits, so the pattern has to be something the room does not build. The end comes while it reads, and then it only reads the sender's own symbols in the sender's beat, and white never appears in the text. Only a disturbance in the middle of a message could look like white, and then that message is broken anyway.

**What the frame costs (Frames 29 and 30).** A team with three colors and three symbols per character uses a preamble of six symbols and one white as the end marker; brackets under each row name the three parts. BUSY FROGS DANCE has 16 characters, which makes 48 symbols of text and 7 of frame: 7 of 55 symbols carry no text, about 13 %. HI has 6 symbols of text and the same 7 of frame, so 7 of 13 symbols carry no text, about 54 %. The scoreboard counts characters per second, and the frame is time in which no character arrives. The frame costs every message the same, so short messages pay most.

**Your receiver has just recognized red (Frames 31 to 34).** What should the receiver do with this red? The reading alone cannot decide. While waiting, it is room light or part of the preamble; while reading, the same red is a symbol of the text. The same reading calls for a different reaction depending on what came before, so the receiver needs a memory: a state.

**Two states (Frames 35 to 37).** While the receiver is waiting, it looks for the preamble and discards every other color. When the preamble is complete, it switches to reading, and from then on it keeps every color as text until the end marker comes. The end marker takes it back to waiting after it has handed over the message and emptied it. Forget this way back, and your receiver reads exactly one message.

**A state is only a variable (Frames 38 to 69).** The receiver in Python needs nineteen lines: a variable `state`, an endless loop and one branch per state. `receive_symbol()` is your function from the challenges and returns the next color on each call, in the sender's beat. The trace goes through one complete run, and beside the code every variable keeps its own row in every frame: `received` shows everything that has arrived so far, then `color`, `state`, `seen`, `message`, the message read as text and what was printed, and the variable that has just changed is marked yellow. For every new color the trace first stops on `color = receive_symbol()` and then on the line this color leads to. First the receiver sees the room, read as off. With the seventh color, off drops out of `seen`, `seen` holds exactly red blue three times, and the state changes to `reading`. From then on the same red is text and is appended, three symbols for H and three for I, and the row "as text" shows HI growing. Then comes white, the end marker: the message is printed, and then the two lines that are most often missing set the state back to `waiting` and empty `message`.

```python
PREAMBLE = ["red", "blue", "red", "blue", "red", "blue"]
END = "white"

state = "waiting"
seen = []
message = []
while True:
    color = receive_symbol()
    if state == "waiting":
        seen = (seen + [color])[-6:]
        if seen == PREAMBLE:
            state = "reading"
    elif state == "reading":
        if color == END:
            print(message)
            state = "waiting"
            message = []
        else:
            message.append(color)
```

**When the end never comes (Frames 70 and 71).** First only the upper row appears, what the sender sends: the preamble, the data and the white end marker, then after a pause the next message. The next step adds the lower row, what arrives: in the middle of the message somebody holds a hand into the beam, the rest never arrives, and with it the end marker. The obvious thought is that this one message is lost, but that is wrong. The receiver stays in `reading` and does not look for the preamble at all, because it only does so while waiting. The next message starts cleanly with its pattern, and the receiver passes over it, so it loses every message from now on. What it needs is an abort rule: if the end marker has not come after an agreed time or number of symbols, discard and go back to waiting. Whoever outputs fragments should mark them, because half a message that passes for a whole one is worse than none.

**How the receiver can notice that something went wrong (Frames 72 to 76).** Waiting for an agreed time or number of symbols is one sign, but not the only one. If the receiver reads off or the room's light in the middle of a message, although the sender only sends active colors, the beam is interrupted. If the preamble turns up while it reads, a new message has probably begun before the old one ended, provided the preamble cannot occur in the data. And a check at the end reveals what got lost or garbled on the way: if the sender adds, for example, the number of characters before the end marker, the receiver compares it with what has arrived. Whichever sign you choose, the abort rule stays the same: discard, mark it, and go back to waiting.

**The three questions, answered (Frames 77 to 80).** The checklist from the beginning, now checked one by one: a message starts after the preamble, it ends at the end marker or after the counted characters, and when something goes wrong an abort rule takes the receiver back to waiting.

## Part 4: the agreement

**A protocol is an agreement someone else can implement (Frame 82).** Symbols, start, end, timing and the failure case are all settled before the first symbol. The test is not whether it runs between your own two devices, but whether someone who does not know you can build a receiver from your description alone.

**The test for your specification (Frames 83 and 84).** This specification looks complete: symbols, start, codebook, end. Two things are missing. Without the duration of a symbol, another team cannot even sample the preamble reliably, and without a rule for the failure case every implementation behaves differently as soon as something goes wrong. Both are obvious to you, and that is exactly why nobody writes them down. The test is whether a team that has never met you could build your receiver from this text alone.

**One complete example (Frame 85).** HI, written out as everything the sender transmits: red blue three times as the preamble, then red blue blue for H and green red red for I according to the codebook with three colors, then white as the end marker. An example like this in a specification spares the other team most misunderstandings, because every unclear sentence in the text resolves at the example.

**A standard is an agreement between people (Frame 86).** The shipping container is the example. Only when everybody agreed on the same dimensions did it turn into world trade, not because these dimensions were the best, but because they were the same. That is how standards really come about: not on the drawing board, but from comparing solutions that work. The Transmission Control Protocol, which carries most of the traffic on the internet, became exactly such a document in 1981, RFC 793. What lies below the frame, colors, speed and calibration, stays your business even with a common frame.

**An HTTP request is a frame, too (Frames 87 to 89).** Every time a browser loads a page or sends a form, it sends a request according to the Hypertext Transfer Protocol. The request is text, line by line: the request line with the method, here POST, the path and the version, then the headers, one name and one value per line. The second step shows how the server knows where things end. An empty line ends the headers, which works as an end marker because a header line is never empty. The body may contain anything, empty lines included, so `Content-Length` says beforehand how many bytes follow, which is a length field. HTTP uses both ways of marking the end, each where it fits. The third step shows what goes over the line as bytes. The request line and the headers are ASCII, a codebook with eight places of 0 and 1, so every character is one byte: H is the decimal number 72, which is the binary number 01001000, and I is 73, which is 01001001. Every line ends with the two bytes CR and LF, and the empty line consists of nothing else, so the server actually looks for CR LF CR LF. The body is encoded as `Content-Type` says, here UTF-8, and `Content-Length` counts bytes rather than characters, so an ä would count twice. This holds for HTTP/1.1; HTTP/2 and HTTP/3 send binary frames with a length field at the front.

**Frames inside frames (Frames 90 to 93).** The request travels inside several frames, one inside the other, built up row by row. Ethernet, in the cable or over Wi-Fi, starts every frame with a preamble of seven bytes `10101010` and ends it with a checksum. IP carries the packet across the internet, and its header holds the addresses and the total length, a length field. TCP numbers every byte; the receiver confirms what has arrived, and whatever is missing the sender sends again, which is its answer to what happens when something goes wrong. Because TCP delivers a stream of bytes without message boundaries, HTTP on top needs a frame of its own once more. Every layer puts its own frame around what the layer above hands it, with the same ideas as your receiver.

**What to take away (Frames 94 to 100).**

- A stream of readings without a frame means nothing.
- A preamble of active colors, several symbols long, marks the start.
- Length field or end marker: each has its price.
- The frame costs every message the same symbols.
- A state decides what a reading means, and the way back matters.
- Without an abort rule one break costs every later message.

**Reflect (Frames 101 to 103).** Which of your colors could you reserve for the end, and what does that cost your codebook? How would your receiver notice that a message broke off? What would a team that never met you need to know to build your receiver?
