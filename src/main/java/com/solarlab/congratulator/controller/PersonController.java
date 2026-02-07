package com.solarlab.congratulator.controller;

import com.solarlab.congratulator.dto.PersonRequest;
import com.solarlab.congratulator.dto.PersonResponse;
import com.solarlab.congratulator.service.PersonService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/people")
public class PersonController {

    private final PersonService service;

    public PersonController(PersonService service) {
        this.service = service;
    }

    @GetMapping
    public List<PersonResponse> all() {
        return service.getAll();
    }

    @GetMapping("/upcoming")
    public List<PersonResponse> upcoming(@RequestParam(defaultValue = "14") int days) {
        return service.getUpcoming(days);
    }

    @PostMapping
    public PersonResponse create(@Valid @RequestBody PersonRequest req) {
        return service.create(req);
    }

    @PutMapping("/{id}")
    public PersonResponse update(@PathVariable long id, @Valid @RequestBody PersonRequest req) {
        return service.update(id, req);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable long id) {
        service.delete(id);
    }

    @PostMapping(value = "/{id}/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public PersonResponse uploadPhoto(@PathVariable long id, @RequestPart("file") MultipartFile file) throws IOException {
        return service.uploadPhoto(id, file);
    }

    @DeleteMapping("/{id}/photo")
    public PersonResponse deletePhoto(@PathVariable long id) {
        return service.deletePhoto(id);
    }
}