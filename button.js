const button = document.querySelector('#button');
const map = document.querySelector('#map');
const treat = document.querySelector('#treat');
const message = document.querySelector('#message');
const counter = document.querySelector('#counter');
const callPolice = document.querySelector('#call-police');
const police = document.querySelector('#police');
const prison = document.querySelector('#prison');
const prisonCell = document.querySelector('#prison-cell');
const prisonMessage = document.querySelector('#prison-message');
const edgePadding = 12;
const fleeDistance = 220;
const triggerDistance = 150;
const eatingTime = 1000;
const policeArrivalTime = 500;
let treatsLeft = 3;
let keepButtonOnTreat = false;
let isEating = false;
let isPoliceCalled = false;
let isCaught = false;
let treatX = 0;
let treatY = 0;
let eatingTimer = null;

button.style.position = 'fixed';
button.style.transform = 'none';
button.style.margin = '0';
button.style.left = `${(window.innerWidth - button.offsetWidth) / 2}px`;
button.style.top = `${(window.innerHeight - button.offsetHeight) / 2}px`;

window.addEventListener('mousemove', (event) => {
  if (isEating || isPoliceCalled) {
    return;
  }

  const rect = button.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const awayX = centerX - event.clientX;
  const awayY = centerY - event.clientY;
  const distance = Math.hypot(awayX, awayY);

  if (
    keepButtonOnTreat &&
    Math.hypot(treatX - event.clientX, treatY - event.clientY) <= triggerDistance
  ) {
    return;
  }
  keepButtonOnTreat = false;

  if (distance > triggerDistance) {
    return;
  }

  const directionX = distance === 0 ? 1 : awayX / distance;
  const directionY = distance === 0 ? 0 : awayY / distance;
  const maxLeft = window.innerWidth - rect.width - edgePadding;
  const maxTop = window.innerHeight - rect.height - edgePadding;
  let newLeft = Math.max(
    edgePadding,
    Math.min(maxLeft, rect.left + directionX * fleeDistance),
  );
  let newTop = Math.max(
    edgePadding,
    Math.min(maxTop, rect.top + directionY * fleeDistance),
  );

  const newCenterX = newLeft + rect.width / 2;
  const newCenterY = newTop + rect.height / 2;
  if (Math.hypot(newCenterX - event.clientX, newCenterY - event.clientY) <= distance) {
    const corners = [
      [edgePadding, edgePadding],
      [maxLeft, edgePadding],
      [edgePadding, maxTop],
      [maxLeft, maxTop],
    ];
    [newLeft, newTop] = corners.reduce((farthest, position) => {
      const candidateDistance = Math.hypot(
        position[0] + rect.width / 2 - event.clientX,
        position[1] + rect.height / 2 - event.clientY,
      );
      const farthestDistance = Math.hypot(
        farthest[0] + rect.width / 2 - event.clientX,
        farthest[1] + rect.height / 2 - event.clientY,
      );
      return candidateDistance > farthestDistance ? position : farthest;
    });
  }

  button.style.left = `${newLeft}px`;
  button.style.top = `${newTop}px`;
});

map.addEventListener('click', (event) => {
  if (event.target.closest('button, #message, #instructions, #counter')) {
    return;
  }

  if (isEating || isPoliceCalled) {
    return;
  }

  if (treatsLeft === 0) {
    message.textContent = 'No treats left!';
    return;
  }

  const rect = button.getBoundingClientRect();
  const maxLeft = window.innerWidth - rect.width - edgePadding;
  const maxTop = window.innerHeight - rect.height - edgePadding;
  const newLeft = Math.max(
    edgePadding,
    Math.min(maxLeft, event.clientX - rect.width / 2),
  );
  const newTop = Math.max(
    edgePadding,
    Math.min(maxTop, event.clientY - rect.height / 2),
  );

  treatX = newLeft + rect.width / 2;
  treatY = newTop + rect.height / 2;
  treat.hidden = false;
  treat.style.left = `${treatX}px`;
  treat.style.top = `${treatY}px`;
  button.style.left = `${newLeft}px`;
  button.style.top = `${newTop}px`;
  button.textContent = 'NOM...';
  button.classList.add('eating');
  message.textContent = 'The button is eating your treat...';
  callPolice.disabled = false;
  callPolice.textContent = 'Call the police';
  keepButtonOnTreat = true;
  isEating = true;

  eatingTimer = window.setTimeout(() => {
    treat.hidden = true;
    treatsLeft -= 1;
    counter.textContent = `Treats left: ${treatsLeft}`;
    message.textContent = treatsLeft === 0
      ? 'All treats eaten!'
      : 'The button ate your treat!';
    button.textContent = 'PRESS';
    button.classList.remove('eating');
    keepButtonOnTreat = false;
    isEating = false;
    callPolice.disabled = true;
    eatingTimer = null;
  }, eatingTime);
});

button.addEventListener('click', () => {
  if (isCaught) {
    prisonMessage.textContent = 'You won';
  }
});

callPolice.addEventListener('click', () => {
  if (isPoliceCalled || isCaught || !isEating) {
    return;
  }

  isPoliceCalled = true;
  callPolice.disabled = true;
  callPolice.textContent = 'Police are on the way...';
  message.textContent = 'The police are coming!';

  const rect = button.getBoundingClientRect();
  police.style.top = `${rect.top + rect.height / 2}px`;
  police.style.left = '-80px';
  police.hidden = false;
  window.requestAnimationFrame(() => {
    police.style.left = `${rect.left + rect.width / 2}px`;
  });

  window.setTimeout(() => {
    if (!isEating) {
      police.hidden = true;
      isPoliceCalled = false;
      callPolice.disabled = true;
      callPolice.textContent = 'Call the police';
      message.textContent = 'Too late! The button finished eating before the police arrived.';
      return;
    }

    isCaught = true;
    isEating = false;
    if (eatingTimer !== null) {
      window.clearTimeout(eatingTimer);
      eatingTimer = null;
    }
    treat.hidden = true;
    button.classList.remove('eating');
    button.classList.add('prisoner');
    button.textContent = 'PRESS';
    button.disabled = false;
    button.style.position = 'absolute';
    button.style.left = '50%';
    button.style.top = '58%';
    button.style.transform = 'translate(-50%, -50%)';
    button.style.zIndex = '1';
    prisonCell.append(button);
    map.hidden = true;
    prison.hidden = false;
    prisonMessage.textContent = 'The button is in jail. Click it to win!';
  }, policeArrivalTime);
});
