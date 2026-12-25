#!/usr/bin/env python3
"""A ring all-reduce between real processes, to check the model on the site.

Each process stands in for a GPU. It holds a list of numbers and passes pieces
to its neighbour over a local socket that is held to a fixed speed. No process
waits for a common signal between steps: each goes on as soon as its own piece
has been sent and the next one has arrived.

The links are slow on purpose, so that a busy computer hardly shows in the times.

Usage: python3 tools/ring_test.py        (standard library only, about three minutes)
"""
import socket
import threading
import time
from array import array
from multiprocessing import Barrier, Process, Queue

ITEMS = 96_000         # numbers per process, 4 bytes each
SPEED = 160_000        # bytes per second on a healthy link
SLOW = 3               # a slowed link runs at a third of that
RUNS = 3


def send(link, data, speed):
    """Send at a fixed speed: after each block, wait until it is due."""
    start = time.perf_counter()
    for i in range(0, len(data), 4096):
        link.sendall(data[i:i + 4096])
        due = start + min(i + 4096, len(data)) / speed
        time.sleep(max(0, due - time.perf_counter()))


def receive(link, size):
    data = bytearray()
    while len(data) < size:
        data += link.recv(size - len(data))
    return array('f', bytes(data))


def worker(me, count, right, left, speed, ready, results):
    numbers = array('f', [me + 1.0]) * ITEMS
    size = ITEMS // count
    piece = lambda c: slice(c * size, (c + 1) * size)
    ready.wait()
    start = time.perf_counter()
    for step in range(2 * (count - 1)):
        adding = step < count - 1
        # the same schedule as assets/ring.js
        out = (me - step) % count if adding else (me + 1 - (step - (count - 1))) % count
        into = (out - 1) % count
        sender = threading.Thread(target=send, args=(right, numbers[piece(out)].tobytes(), speed))
        sender.start()
        got = receive(left, size * 4)
        numbers[piece(into)] = array('f', map(float.__add__, numbers[piece(into)], got)) if adding else got
        sender.join()
    took = time.perf_counter() - start
    total = count * (count + 1) / 2
    results.put((took, all(x == total for x in numbers)))


def run(count, slow_link=None):
    pairs = [socket.socketpair() for _ in range(count)]      # pair g carries g to g + 1
    ready, results = Barrier(count), Queue()
    jobs = [Process(target=worker, args=(g, count, pairs[g][0], pairs[g - 1][1],
                                         SPEED / (SLOW if g == slow_link else 1), ready, results))
            for g in range(count)]
    for job in jobs:
        job.start()
    done = [results.get(timeout=120) for _ in jobs]
    for job in jobs:
        job.join()
    assert all(right for _, right in done), 'a process ended with a wrong sum'
    return max(took for took, _ in done)


if __name__ == '__main__':
    unit = ITEMS * 4 / SPEED                                  # one full copy over one healthy link
    print(f'time in units of one full copy over one healthy link ({unit:.2f} s), fastest of {RUNS} runs')
    print('GPUs  model  healthy  one slow link  slower by')
    for count in (4, 6, 8):
        healthy = min(run(count) for _ in range(RUNS)) / unit
        slowed = min(run(count, slow_link=1) for _ in range(RUNS)) / unit
        print(f'{count:4}  {2 * (count - 1) / count:5.2f}  {healthy:7.2f}  {slowed:13.2f}  {slowed / healthy:8.2f}x')
    print('every process ended with the right sum in every run')
