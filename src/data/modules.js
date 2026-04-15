export const instructor = 'Dr Faris Al-Taweel'

export const modules = [
  {
    slug: 'mvc-basics',
    title: 'MVC Basics',
    shortTitle: 'Basics',
    level: 'Beginner',
    duration: '35 min',
    summary: 'Understand what Model, View, and Controller each owns.',
    goals: [
      'Explain the MVC request flow',
      'Separate data, logic, and UI responsibilities',
      'Read simple controller and Razor examples',
    ],
    explanation:
      'MVC keeps a web app easier to reason about by splitting responsibilities. A controller receives the request, asks models for data, and returns a view. The view focuses on rendering, not business logic.',
    codeTitle: 'A controller returning a model to a view',
    code: `public IActionResult Index()
{
    var students = new List<Student>
    {
        new Student { Id = 1, Name = "Sara" },
        new Student { Id = 2, Name = "Omar" }
    };

    return View(students);
}`,
    diagram: ['Browser sends URL', 'Routing chooses controller', 'Action prepares data', 'View renders HTML'],
    commonMistakes: [
      'Putting database or list-building code directly in the Razor view.',
      'Returning a view without passing the model it expects.',
      'Confusing the controller class name with the route segment. StudentsController maps to /Students.',
    ],
    examTraps: [
      'MVC is separation of concerns, not a database pattern.',
      'The view displays the model; it should not receive HTTP requests directly.',
    ],
    exercise: {
      prompt: 'Add a third student and return the list to the Index view.',
      starter: `public IActionResult Index()
{
    var students = new List<Student>
    {
        new Student { Id = 1, Name = "Sara" },
        new Student { Id = 2, Name = "Omar" }
    };

    return View(students);
}`,
      hint: 'Add one more Student object inside the collection initializer.',
      solution: `public IActionResult Index()
{
    var students = new List<Student>
    {
        new Student { Id = 1, Name = "Sara" },
        new Student { Id = 2, Name = "Omar" },
        new Student { Id = 3, Name = "Lina" }
    };

    return View(students);
}`,
    },
    predict: {
      question: 'What view file does return View(students) use inside StudentsController.Index?',
      answer: 'Views/Students/Index.cshtml',
    },
    bug: {
      title: 'The data disappears after every request',
      broken: `public class StudentsController : Controller
{
    private List<Student> students = new List<Student>();
}`,
      fix: `public class StudentsController : Controller
{
    private static List<Student> students = new List<Student>();
}`,
      reason: 'A normal instance field is recreated when a new controller instance is created. Static keeps the in-memory practice list shared while the app runs.',
    },
    quiz: [
      {
        q: 'Which MVC part receives the URL request first after routing?',
        options: ['Controller action', 'Razor view', 'Model class'],
        answer: 0,
      },
      {
        q: 'What should a view mostly contain?',
        options: ['HTML and Razor display logic', 'Database calls', 'Routing rules'],
        answer: 0,
      },
    ],
  },
  {
    slug: 'routing',
    title: 'Routing',
    shortTitle: 'Routing',
    level: 'Core',
    duration: '45 min',
    summary: 'Map URLs to controllers, actions, and route values.',
    goals: [
      'Read conventional routes',
      'Use route parameters and constraints',
      'Understand attribute routing tokens',
    ],
    explanation:
      'Routing turns a URL into route values. With the default pattern, /Students/Details/2 means controller Students, action Details, and id 2. Attribute routes let actions declare their own URLs.',
    codeTitle: 'Default route pattern',
    code: `app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");`,
    diagram: ['URL typed', 'Route pattern checked', 'Values extracted', 'Action invoked'],
    commonMistakes: [
      'Forgetting that {id?} is optional.',
      'Using /Students/Details/abc when the action expects {id:int}.',
      'Expecting [Route("~/Details/{id}")] to include /Students. The tilde makes it absolute.',
    ],
    examTraps: [
      '[controller] uses the controller name without the Controller suffix.',
      'Route constraints reject invalid URLs before the action body runs.',
    ],
    exercise: {
      prompt: 'Write an attribute route that only accepts numeric ids for student details.',
      starter: `[Route("[controller]")]
public class StudentsController : Controller
{
    public IActionResult Details(int id)
    {
        return View();
    }
}`,
      hint: 'Put the route on the action and use {id:int}.',
      solution: `[Route("[controller]")]
public class StudentsController : Controller
{
    [Route("Details/{id:int}")]
    public IActionResult Details(int id)
    {
        return View();
    }
}`,
    },
    predict: {
      question: 'For /Students/Details/2, what are the controller, action, and id?',
      answer: 'controller = Students, action = Details, id = 2',
    },
    bug: {
      title: 'The route accepts letters when the exam says numbers only',
      broken: `[Route("Details/{id}")]
public IActionResult Details(int id)
{
    return View();
}`,
      fix: `[Route("Details/{id:int}")]
public IActionResult Details(int id)
{
    return View();
}`,
      reason: 'The :int constraint makes routing reject non-numeric id segments.',
    },
    quiz: [
      {
        q: 'What does {id:int} do?',
        options: ['Allows only integer values', 'Makes id optional', 'Renames the controller'],
        answer: 0,
      },
      {
        q: 'What does ~/ do in an attribute route?',
        options: ['Makes the route absolute', 'Starts model binding', 'Loads a layout'],
        answer: 0,
      },
    ],
  },
  {
    slug: 'views-tag-helpers',
    title: 'Views and Tag Helpers',
    shortTitle: 'Views',
    level: 'Core',
    duration: '40 min',
    summary: 'Render Razor views and generate safer links/forms.',
    goals: [
      'Use @model correctly',
      'Generate links with tag helpers',
      'Bind form inputs to model properties',
    ],
    explanation:
      'Razor views mix HTML with C# expressions. Tag helpers keep URLs and form names aligned with your controllers and models, so refactors are safer than writing links by hand.',
    codeTitle: 'Details link generated by tag helpers',
    code: `<a asp-controller="Students"
   asp-action="Details"
   asp-route-id="1">
   View details
</a>`,
    diagram: ['Razor file compiled', 'Tag helpers run', 'HTML generated', 'Browser displays page'],
    commonMistakes: [
      'Forgetting @model at the top of a strongly typed view.',
      'Writing href="/Students/Details/1" everywhere instead of using tag helpers.',
      'Using asp-for without matching model property names.',
    ],
    examTraps: [
      'asp-route-id passes a route value named id.',
      'asp-validation-for displays validation messages for one property.',
    ],
    exercise: {
      prompt: 'Create an Edit link for a student with id 5.',
      starter: `<a>
    Edit
</a>`,
      hint: 'Use asp-action and asp-route-id.',
      solution: `<a asp-action="Edit" asp-route-id="5">
    Edit
</a>`,
    },
    predict: {
      question: 'What HTML URL can asp-action="Details" asp-route-id="1" generate in Students/Index?',
      answer: '/Students/Details/1',
    },
    bug: {
      title: 'The Name input does not bind',
      broken: `<input name="StudentName" />`,
      fix: `<input asp-for="Name" />`,
      reason: 'Model binding matches posted field names to model property names. asp-for generates the correct name attribute.',
    },
    quiz: [
      {
        q: 'What does asp-action select?',
        options: ['The controller action name', 'The model class', 'The database table'],
        answer: 0,
      },
      {
        q: 'Where do validation messages for one property appear?',
        options: ['asp-validation-for', 'asp-controller', 'asp-route-id'],
        answer: 0,
      },
    ],
  },
  {
    slug: 'forms-binding',
    title: 'Forms and Model Binding',
    shortTitle: 'Forms',
    level: 'Core',
    duration: '45 min',
    summary: 'Connect posted form fields to action parameters.',
    goals: [
      'Separate GET and POST actions',
      'Name fields for model binding',
      'Trace submitted data into an object',
    ],
    explanation:
      'A GET action usually shows an empty form. A POST action receives submitted values. Model binding reads form field names and creates a Student object for you.',
    codeTitle: 'Create form actions',
    code: `[HttpGet]
public IActionResult Create()
{
    return View();
}

[HttpPost]
public IActionResult Create(Student student)
{
    students.Add(student);
    return RedirectToAction("Index");
}`,
    diagram: ['GET shows form', 'User submits fields', 'Model binder creates object', 'POST action saves result'],
    commonMistakes: [
      'Using only a POST action and wondering why the form page does not open.',
      'Input names that do not match model properties.',
      'Returning View() after a successful POST and accidentally resubmitting on refresh.',
    ],
    examTraps: [
      'Model binding happens before the action body runs.',
      'RedirectToAction after POST is the common success path.',
    ],
    exercise: {
      prompt: 'Write a POST Create action that accepts a Student and redirects to Index.',
      starter: `[HttpPost]
public IActionResult Create()
{
}`,
      hint: 'Add Student student as a parameter.',
      solution: `[HttpPost]
public IActionResult Create(Student student)
{
    students.Add(student);
    return RedirectToAction("Index");
}`,
    },
    predict: {
      question: 'If a form posts Name=Ali and Age=20, what object can the action receive?',
      answer: 'new Student { Name = "Ali", Age = 20 }',
    },
    bug: {
      title: 'The form posts, but the object is empty',
      broken: `<input name="student_name" />
<input name="student_age" />`,
      fix: `<input asp-for="Name" />
<input asp-for="Age" />`,
      reason: 'The posted names must match properties such as Name and Age for default model binding.',
    },
    quiz: [
      {
        q: 'Which action usually displays the empty Create form?',
        options: ['[HttpGet] Create', '[HttpPost] Create', 'DeleteConfirmed'],
        answer: 0,
      },
      {
        q: 'What creates the Student object from form values?',
        options: ['Model binding', 'The layout page', 'Bootstrap'],
        answer: 0,
      },
    ],
  },
  {
    slug: 'validation',
    title: 'Validation',
    shortTitle: 'Validation',
    level: 'Important',
    duration: '40 min',
    summary: 'Use attributes and ModelState to reject invalid data.',
    goals: [
      'Add validation attributes',
      'Check ModelState.IsValid',
      'Return the same view with messages',
    ],
    explanation:
      'Validation protects the app from incomplete or incorrect data. Attributes describe rules on the model, ModelState stores validation results, and the view displays useful messages.',
    codeTitle: 'Validation attributes on a model',
    code: `public class Student
{
    public int Id { get; set; }

    [Required]
    public string Name { get; set; }

    [Range(18, 60)]
    public int Age { get; set; }
}`,
    diagram: ['Form posted', 'Rules checked', 'ModelState updated', 'View or redirect returned'],
    commonMistakes: [
      'Saving data before checking ModelState.IsValid.',
      'Redirecting on invalid data, which loses validation messages.',
      'Forgetting validation scripts for client-side validation.',
    ],
    examTraps: [
      'Invalid POST usually returns View(model), not RedirectToAction.',
      '[EmailAddress] checks format; it does not confirm the email exists.',
    ],
    exercise: {
      prompt: 'Guard the save operation with ModelState.IsValid.',
      starter: `[HttpPost]
public IActionResult Create(Student student)
{
    students.Add(student);
    return RedirectToAction("Index");
}`,
      hint: 'Return View(student) when invalid.',
      solution: `[HttpPost]
public IActionResult Create(Student student)
{
    if (!ModelState.IsValid)
    {
        return View(student);
    }

    students.Add(student);
    return RedirectToAction("Index");
}`,
    },
    predict: {
      question: 'What should happen when Name is empty and [Required] is used?',
      answer: 'ModelState.IsValid becomes false and the form should be shown again with a message.',
    },
    bug: {
      title: 'Invalid students are still saved',
      broken: `[HttpPost]
public IActionResult Create(Student student)
{
    students.Add(student);
    return RedirectToAction("Index");
}`,
      fix: `[HttpPost]
public IActionResult Create(Student student)
{
    if (!ModelState.IsValid)
    {
        return View(student);
    }

    students.Add(student);
    return RedirectToAction("Index");
}`,
      reason: 'The controller must check ModelState before saving.',
    },
    quiz: [
      {
        q: 'Where do you check whether submitted data passed validation?',
        options: ['ModelState.IsValid', 'ViewBag.Title', 'asp-controller'],
        answer: 0,
      },
      {
        q: 'Which attribute requires a value?',
        options: ['[Required]', '[HttpGet]', '[Route]'],
        answer: 0,
      },
    ],
  },
  {
    slug: 'crud',
    title: 'Full CRUD Applications',
    shortTitle: 'CRUD',
    level: 'Project',
    duration: '55 min',
    summary: 'Build Create, Read, Update, and Delete flows cleanly.',
    goals: [
      'Map CRUD actions to controller methods',
      'Use redirects after successful changes',
      'Recognize common delete/edit patterns',
    ],
    explanation:
      'CRUD is the practical shape of many MVC apps. Index reads a list, Details reads one record, Create adds, Edit updates, and Delete removes. GET actions show pages; POST actions change data.',
    codeTitle: 'Common CRUD action names',
    code: `Index()       // list
Details(id)   // read one
Create()      // GET form
Create(model) // POST save
Edit(id)      // GET form
Edit(model)   // POST update
Delete(id)    // GET confirm
Delete(model) // POST remove`,
    diagram: ['Index list', 'Details page', 'Create/Edit forms', 'Delete confirmation'],
    commonMistakes: [
      'Letting Edit create duplicates instead of updating an existing item.',
      'Deleting on a GET request in real applications.',
      'Not handling the case where an id does not exist.',
    ],
    examTraps: [
      'GET should be safe; POST changes data.',
      'Details and Edit often need an id parameter.',
    ],
    exercise: {
      prompt: 'Find a student by id and update the Name.',
      starter: `[HttpPost]
public IActionResult Edit(Student student)
{
    return RedirectToAction("Index");
}`,
      hint: 'Find the existing student, then copy the submitted values.',
      solution: `[HttpPost]
public IActionResult Edit(Student student)
{
    var existing = students.FirstOrDefault(s => s.Id == student.Id);
    if (existing == null)
    {
        return NotFound();
    }

    existing.Name = student.Name;
    existing.Age = student.Age;
    return RedirectToAction("Index");
}`,
    },
    predict: {
      question: 'Which CRUD actions normally need both GET and POST versions?',
      answer: 'Create and Edit commonly use GET for the form and POST for saving.',
    },
    bug: {
      title: 'Edit creates a duplicate student',
      broken: `[HttpPost]
public IActionResult Edit(Student student)
{
    students.Add(student);
    return RedirectToAction("Index");
}`,
      fix: `[HttpPost]
public IActionResult Edit(Student student)
{
    var existing = students.FirstOrDefault(s => s.Id == student.Id);
    if (existing == null)
    {
        return NotFound();
    }

    existing.Name = student.Name;
    return RedirectToAction("Index");
}`,
      reason: 'Edit should update the existing item instead of adding another one.',
    },
    quiz: [
      {
        q: 'Which action usually lists all students?',
        options: ['Index', 'Create POST', 'Delete POST'],
        answer: 0,
      },
      {
        q: 'Which HTTP method should delete data in a real app?',
        options: ['POST', 'GET', 'HEAD'],
        answer: 0,
      },
    ],
  },
]

export const forumThreads = [
  {
    title: 'Why did my in-memory list reset?',
    tag: 'Controller state',
    replies: 4,
    excerpt: 'Short answer: a controller instance is not a database. Static helps for a classroom demo, but a real app uses a database or service.',
  },
  {
    title: 'When do I return View(model) instead of redirecting?',
    tag: 'Validation',
    replies: 7,
    excerpt: 'Return the same view when validation fails, so the user keeps their input and sees the validation messages.',
  },
  {
    title: 'What is the fastest way to read a route in the exam?',
    tag: 'Routing',
    replies: 3,
    excerpt: 'Start with the pattern: controller, action, optional id. Then check constraints and attribute routes.',
  },
]

export const examQuestions = modules.flatMap((module) =>
  module.quiz.map((question) => ({
    ...question,
    module: module.shortTitle,
  })),
)

export const roadmapSteps = [
  {
    title: 'Read the URL',
    detail: 'Start with the route pattern before thinking about controller code.',
    checkpoint: 'Can you extract controller, action, and id from /Students/Details/2?',
  },
  {
    title: 'Find the Action',
    detail: 'The controller action is the first C# method that handles the request.',
    checkpoint: 'Can you explain why Details(int id) receives 2?',
  },
  {
    title: 'Trace the Data',
    detail: 'Follow the model from action parameter, to list/database, to View(model).',
    checkpoint: 'Can you spot when a view expects IEnumerable<Student>?',
  },
  {
    title: 'Check Validation',
    detail: 'Before saving, ModelState decides whether the POST is trusted.',
    checkpoint: 'Can you explain why invalid POST returns View(student)?',
  },
  {
    title: 'Finish CRUD',
    detail: 'Build Index, Details, Create, Edit, and Delete as connected flows.',
    checkpoint: 'Can you say which actions are GET and which are POST?',
  },
]

export const flashcards = [
  {
    front: 'What does MVC separate?',
    back: 'Model stores data shape, Controller handles request logic, View renders HTML.',
    module: 'Basics',
  },
  {
    front: 'What does /Students/Details/2 map to?',
    back: 'StudentsController.Details(2) with the default route.',
    module: 'Routing',
  },
  {
    front: 'What does asp-route-id="5" do?',
    back: 'It passes a route value named id with the value 5.',
    module: 'Views',
  },
  {
    front: 'Why do Create and Edit often have two actions?',
    back: 'GET displays the form. POST receives submitted data and saves changes.',
    module: 'Forms',
  },
  {
    front: 'What should happen when ModelState.IsValid is false?',
    back: 'Return the same view with the submitted model so validation messages can appear.',
    module: 'Validation',
  },
  {
    front: 'Why is deleting with GET a bad real-world habit?',
    back: 'GET should be safe. Data-changing actions should use POST or another unsafe method.',
    module: 'CRUD',
  },
]

export const glossaryTerms = [
  {
    term: 'Action',
    meaning: 'A public controller method that handles a request and returns a result.',
    example: 'public IActionResult Details(int id)',
  },
  {
    term: 'Route Constraint',
    meaning: 'A rule that limits which URL values can match a route.',
    example: '{id:int}',
  },
  {
    term: 'Model Binding',
    meaning: 'The process that creates action parameters from route, query, and form values.',
    example: 'Create(Student student)',
  },
  {
    term: 'Tag Helper',
    meaning: 'Razor syntax that generates HTML using MVC route and model information.',
    example: 'asp-action="Details"',
  },
  {
    term: 'ModelState',
    meaning: 'A validation state dictionary for submitted values.',
    example: 'if (!ModelState.IsValid) return View(student);',
  },
  {
    term: 'RedirectToAction',
    meaning: 'Returns a redirect response to another controller action.',
    example: 'return RedirectToAction("Index");',
  },
]

export const mistakeClinic = [
  {
    symptom: 'Details page returns 404 for /Students/Details/abc',
    cause: 'The route or action expects a numeric id.',
    fix: 'Use /Students/Details/2 or remove the int constraint if text ids are intentional.',
    clue: '{id:int} rejects letters before the action runs.',
  },
  {
    symptom: 'Create form opens, but the saved Student has empty properties',
    cause: 'Input names do not match Student property names.',
    fix: 'Use asp-for="Name" and asp-for="Age" so generated names match the model.',
    clue: 'Model binding is name based.',
  },
  {
    symptom: 'Validation messages never appear',
    cause: 'The POST action redirects even when the model is invalid.',
    fix: 'Return View(student) when ModelState.IsValid is false.',
    clue: 'Redirecting starts a new request and loses the validation state.',
  },
  {
    symptom: 'Edit creates a new row instead of changing the old row',
    cause: 'The POST Edit action calls Add instead of finding the existing item.',
    fix: 'Find by id, update properties, then redirect.',
    clue: 'Create adds. Edit updates.',
  },
]

export const projectTemplates = [
  {
    entity: 'Book',
    properties: ['Id', 'Title', 'Author', 'Price'],
    controller: 'BooksController',
    views: ['Index', 'Details', 'Create', 'Edit', 'Delete'],
  },
  {
    entity: 'Course',
    properties: ['Id', 'Name', 'Instructor', 'Hours'],
    controller: 'CoursesController',
    views: ['Index', 'Details', 'Create', 'Edit', 'Delete'],
  },
  {
    entity: 'Student',
    properties: ['Id', 'Name', 'Email', 'Age'],
    controller: 'StudentsController',
    views: ['Index', 'Details', 'Create', 'Edit', 'Delete'],
  },
]

export const sequenceChallenge = [
  'URL request arrives',
  'Routing extracts values',
  'Controller action runs',
  'Model data is prepared',
  'View renders HTML',
]
